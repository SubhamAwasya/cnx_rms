import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./error_page.css";
const Error404 = () => {
  const { t } = useTranslation();
  return (
    <div className="authentication">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="text-center error-page">
              <div className="error_inner">
                <h4 className="">
                  {/* <i className="fa fa-exclamation-triangle text-warning" />{" "} */}
                  {t("The page you were looking for is not found!")}
                </h4>
                <p>
                  {
                    t("You may have mistyped the address or the page may have moved.")
                  }
                </p>
                <Link className="error_btn customBtn" to="/">
                  {t("Back to Home")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Error404;
