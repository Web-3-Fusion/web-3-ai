#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DataSource {
    pub owner: Address,
    pub name: String,
    pub trust_score: u32,
    pub is_active: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct InferenceResult {
    pub source: Address,
    pub data_key: String,
    pub value: i128,
    pub confidence: u32,
    pub timestamp: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct FusedData {
    pub data_key: String,
    pub fused_value: i128,
    pub confidence: u32,
    pub source_count: u32,
    pub last_updated: u64,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Source(Address),
    Inference(u64),
    NextId,
    SourceCount,
}

const MAX_SOURCES: u32 = 100;

fn source_key(source: &Address) -> DataKey {
    DataKey::Source(source.clone())
}

fn inference_key(id: u64) -> DataKey {
    DataKey::Inference(id)
}

#[contract]
pub struct AiFusionContract;

#[contractimpl]
impl AiFusionContract {
    pub fn register_source(env: Env, owner: Address, name: String, initial_score: u32) {
        owner.require_auth();

        let count = env.storage().instance().get::<_, u32>(&DataKey::SourceCount).unwrap_or(0);
        if count >= MAX_SOURCES {
            panic!("max data sources reached");
        }

        let source = DataSource {
            owner: owner.clone(),
            name,
            trust_score: initial_score,
            is_active: true,
        };

        env.storage().instance().set(&source_key(&owner), &source);
        env.storage().instance().set(&DataKey::SourceCount, &(count + 1));
    }

    pub fn get_source(env: Env, owner: Address) -> Option<DataSource> {
        env.storage().instance().get(&source_key(&owner))
    }

    pub fn update_trust_score(env: Env, owner: Address, new_score: u32) {
        owner.require_auth();
        let mut source = Self::get_source(env.clone(), owner.clone())
            .expect("source not found");
        source.trust_score = new_score;
        env.storage().instance().set(&source_key(&owner), &source);
    }

    pub fn submit_inference(
        env: Env,
        source: Address,
        data_key: String,
        value: i128,
        confidence: u32,
    ) -> u64 {
        source.require_auth();

        let src = Self::get_source(env.clone(), source.clone())
            .expect("source not registered");

        if !src.is_active {
            panic!("source is inactive");
        }

        let id = env.storage().instance().get::<_, u64>(&DataKey::NextId).unwrap_or(1);
        let inference = InferenceResult {
            source: source.clone(),
            data_key,
            value,
            confidence,
            timestamp: env.ledger().timestamp(),
        };

        env.storage().instance().set(&inference_key(id), &inference);
        env.storage().instance().set(&DataKey::NextId, &(id + 1));
        id
    }

    pub fn get_inference(env: Env, id: u64) -> Option<InferenceResult> {
        env.storage().instance().get(&inference_key(id))
    }

    pub fn fuse_data(env: Env, data_key: String) -> FusedData {
        let mut total_weighted: i128 = 0;
        let mut total_weight: u128 = 0;
        let mut count: u32 = 0;
        let mut max_confidence: u32 = 0;
        let mut last_ts: u64 = 0;

        let next_id = env.storage().instance().get::<_, u64>(&DataKey::NextId).unwrap_or(1);

        for id in 1..next_id {
            if let Some(inference) = env.storage().instance().get::<_, InferenceResult>(&inference_key(id)) {
                if inference.data_key == data_key {
                    if let Some(source) = Self::get_source(env.clone(), inference.source) {
                        let weight = (source.trust_score as u128) * (inference.confidence as u128);
                        total_weighted += inference.value * (weight as i128);
                        total_weight += weight;
                        count += 1;
                        if inference.confidence > max_confidence {
                            max_confidence = inference.confidence;
                        }
                        if inference.timestamp > last_ts {
                            last_ts = inference.timestamp;
                        }
                    }
                }
            }
        }

        if count == 0 {
            panic!("no data available for key");
        }

        let fused_value = if total_weight > 0 {
            total_weighted / (total_weight as i128)
        } else {
            0
        };

        let avg_confidence = (max_confidence + count * 10) / (count + 1);

        FusedData {
            data_key,
            fused_value,
            confidence: avg_confidence.min(100),
            source_count: count,
            last_updated: last_ts,
        }
    }

    pub fn deactivate_source(env: Env, owner: Address) {
        owner.require_auth();
        let mut source = Self::get_source(env.clone(), owner.clone())
            .expect("source not found");
        source.is_active = false;
        env.storage().instance().set(&source_key(&owner), &source);
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;

    #[test]
    fn test_register_and_inference() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, AiFusionContract);
        let client = AiFusionContractClient::new(&env, &contract_id);

        let user1 = Address::generate(&env);
        let user2 = Address::generate(&env);

        client.register_source(&user1, &String::from_str(&env, "AI Model Alpha"), &90);
        client.register_source(&user2, &String::from_str(&env, "Oracle Beta"), &85);

        let source1 = client.get_source(&user1).unwrap();
        assert_eq!(source1.trust_score, 90);
        assert_eq!(source1.is_active, true);

        let _id1 = client.submit_inference(&user1, &String::from_str(&env, "BTC_PRICE"), &100_000_000_000, &85);
        let _id2 = client.submit_inference(&user2, &String::from_str(&env, "BTC_PRICE"), &99_500_000_000, &80);

        let fused = client.fuse_data(&String::from_str(&env, "BTC_PRICE"));
        assert_eq!(fused.source_count, 2);
    }
}
