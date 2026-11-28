import Services from "./Services";
export class MemberServices extends Services {
  constructor(init) {
    super(init);
    this._name = "WIN LIMIT";
    return this;
  }

  findBetlimit = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/betlimit/find", {
          method: "GET",
          params
        })
    );
  };

  findBetlimitVendors = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/betlimit-vendors", {
          method: "GET",
          params
        })
    );
  };

  findBetlimitTypes = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/betlimit-types", {
          method: "GET",
          params
        })
    );
  };

  findBetlimitGames = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/betlimit-games", {
          method: "GET",
          params
        })
    );
  };


  
  setBetlimit = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/betlimit-set", {
          method: "POST",
          data
        })
    );
  };



}
export default MemberServices;
