import Services from "./Services";
export class MemberServices extends Services {
  constructor(init) {
    super(init);
    this._name = "Member Management";
    return this;
  }

  findUser = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/list", {
          method: "GET",
          params
        })
    );
  };

  transferWallet = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/wallet/transfer", {
          method: "POST",
          data
        })
    );
  };

  potHistory = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/transaction/list", {
          method: "GET",
          params
        })
    );
  };

  findSingleUser = async(params)=>{
    return await this.decorate(
      async () =>
        await this.axios("/agent/find_singe_user", {
          method: "GET",
          params
        })
    );
  };

  // findUserallTransactions = async (params)=>{
  //   return await this.decorate(
  //     async()=>{
  //       await this.axios("/user/all-transactions", {
  //         method: "GET",
  //         params
  //       })
  //     }
  //   )
  // }

  findUserallTransactions = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/user/all-transactions", {
          method: "GET",
          params
        })
    );
  };

  fetchAgentDropdown = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/drop-down", {
          method: "GET",
          params
        })
    );
  };


}
export default MemberServices;
