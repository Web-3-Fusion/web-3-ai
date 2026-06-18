const { SorobanRpc, nativeToScVal, scValToNative, xdr } = require('@stellar/stellar-sdk');

class StellarService {
  constructor(rpcUrl, networkPassphrase, contractId) {
    this.server = new SorobanRpc.Server(rpcUrl);
    this.networkPassphrase = networkPassphrase;
    this.contractId = contractId;
  }

  async registerSource(secretKey, name, trustScore) {
    const { Keypair, Operation, TransactionBuilder, BASE_FEE } = require('@stellar/stellar-sdk');
    const keypair = Keypair.fromSecret(secretKey);
    const account = await this.server.getAccount(keypair.publicKey());

    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(Operation.callContract({
        contractId: this.contractId,
        functionName: 'register_source',
        args: [
          nativeToScVal(keypair.publicKey(), { type: 'address' }),
          nativeToScVal(name, { type: 'string' }),
          nativeToScVal(trustScore, { type: 'u32' }),
        ],
      }))
      .setTimeout(30)
      .build();

    tx.sign(keypair);
    const result = await this.server.sendTransaction(tx);
    return result;
  }

  async submitInference(secretKey, dataKey, value, confidence) {
    const { Keypair, Operation, TransactionBuilder, BASE_FEE } = require('@stellar/stellar-sdk');
    const keypair = Keypair.fromSecret(secretKey);
    const account = await this.server.getAccount(keypair.publicKey());

    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(Operation.callContract({
        contractId: this.contractId,
        functionName: 'submit_inference',
        args: [
          nativeToScVal(keypair.publicKey(), { type: 'address' }),
          nativeToScVal(dataKey, { type: 'string' }),
          nativeToScVal(value, { type: 'i128' }),
          nativeToScVal(confidence, { type: 'u32' }),
        ],
      }))
      .setTimeout(30)
      .build();

    tx.sign(keypair);
    const result = await this.server.sendTransaction(tx);
    return result;
  }

  async getSource(publicKey) {
    const result = await this.server.getContractData(
      this.contractId,
      nativeToScVal(publicKey, { type: 'address' })
    );
    return scValToNative(result.value);
  }

  async fuseData(dataKey) {
    const result = await this.server.getContractData(
      this.contractId,
      nativeToScVal(dataKey, { type: 'string' })
    );
    return scValToNative(result.value);
  }
}

module.exports = StellarService;
