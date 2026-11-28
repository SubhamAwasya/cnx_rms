import Services from "./Services";
export class AgentServices extends Services {
  constructor(init) {
    super(init);
    this._name = "AGENT";
    return this;
  }

  register = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/create", {
          method: "POST",
          data,
        })
    );
  };

  findById = async (id, params) => {
    return await this.decorate(
      async () =>
        await this.axios(`/agent/find?id=${id}`, {
          method: "GET",
          params
        })
    );
  };

  findAgent = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/list", {
          method: "GET",
          params
        })
    );
  };

  updateAgent = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/update", {
          method: "PUT",
          data
        })
    );
  };

  agentTreeList = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/tree/list", {
          method: "GET",
          params
        })
    );
  };

  timeZonelist = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/common/timezone", {
          method: "GET",
          params
        })
    );
  };

  currencyList = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/common/currency", {
          method: "GET",
          params
        })
    );
  };

  createPayment = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/deposit", {
          method: "POST",
          data
        })
    );
  };

  refundPayment = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/withdraw", {
          method: "POST",
          data
        })
    );
  };

  gameList = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/game-list", {
          method: "GET",
          params
        })
    );
  };

  transferWallet = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/wallet/transfer", {
          method: "POST",
          data
        })
    );
  };

  transactionHistory = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/transaction/list", {
          method: "GET",
          params
        })
    );
  };

  updateSettingData = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/setting/update", {
          method: "PUT",
          data
        })
    );
  };

  activities = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/activities", {
          method: "GET",
          params
        })
    );
  };

  betHistoryData = async(params)=>{
    return await this.decorate(
      async () =>
        await this.axios("/agent/bet-history", {
          method: "GET",
          params
        })
    );
    
  }


}
export default AgentServices;
