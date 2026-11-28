import Services from "../_services/Services";

class dashboardServices
 extends Services {
  constructor(init) {
    super(init);
    this._name = "DEPOSIT";
    return this;
  }
  // FIND ------------------------------------------------------------------
  /**
   * @function find
   * @param {Object} params
   * @returns
   */
  findDashboardCount = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios(`/dashboard/count`, {
          method: "GET",
          params,
        })
    );
  };



}

export default dashboardServices
;
