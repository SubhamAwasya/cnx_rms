import Services from "./Services";
export class MemberServices extends Services {
  constructor(init) {
    super(init);
    this._name = "WIN LIMIT";
    return this;
  }

  findWinlimit = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/winlimit/find", {
          method: "GET",
          params
        })
    );
  };


  
  setWinlimit = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/winlimit-set", {
          method: "POST",
          data
        })
    );
  };

}
export default MemberServices;
