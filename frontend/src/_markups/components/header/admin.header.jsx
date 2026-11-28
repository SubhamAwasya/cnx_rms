import React, { useEffect, useState } from 'react'
import './admin.header.css'
import { Link } from "react-router-dom";
import Dropdown from 'react-bootstrap/Dropdown';
import Avatar from '@mui/material/Avatar';
import useServiceContextHook from "../../../_hooks/service.context.hook";
import { useTranslation } from "react-i18next";
import { MenuItem, Select } from '@mui/material';
import { Modal } from 'react-bootstrap';
import { useFormik } from 'formik';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import { toast } from 'react-toastify';
import { notify, notifyHoldingAmount } from '../../../_helpers/notify';
import close_icon from '../../_shared/images/close_icon.svg'
import { ConvertKRlocalString } from '../../../_helpers/utils.helper';
import hidePassword from '../../_shared/images/hide_password.svg'
import showPassword from '../../_shared/images/show_password.svg'

const AdminHeader = () => {
  const {
    services: { auth, agent }, lang, changelanguage, session, socket
  } = useServiceContextHook();

  let { t } = useTranslation();
  const [changePassModal, setChangePassModal] = useState(false)
  const [newPasswordHide, setNewPasswordHide] = useState(false);
  const [repeatPasswordHide, setRepeatPasswordHide] = useState(false);
  const [matchMedia, setMatchMedia] = useState(false);
  const [showDotMenu, setShowDotMenu] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState({
    balance: 0,
    direct_agent_holding_balance: 0,
    downline_agent_holding_balance: 0,
    direct_user_holding_balance: 0,
    downline_user_holding_balance: 0,
    total_deposit: 0,
    total_withdraw: 0,
  })

  const [numberOfUsers, setNumberOfUsers] = useState({
    downline_no_of_agent: 0,
    downline_no_of_user: 0,
    direct_no_of_agent: 0,
    direct_no_of_user: 0,
  })

  const newPasswordHideToggler = () => {
    setNewPasswordHide(!newPasswordHide)
  }
  const repeatPasswordHideToggler = () => {
    setRepeatPasswordHide(!repeatPasswordHide)
  }


  useEffect(() => {
    if ((session?.user?.role == "admin" || session?.user?.role == "agent") && socket?.connected) {
      socket.on("RECEIVE_AGENT_UPDATE", (data) => {
        let total = data?.wallet[data?.currency_type]
        setRealtimeStatus(total)
        setNumberOfUsers({
          downline_no_of_agent: data?.downline_no_of_agent,
          downline_no_of_user: data?.downline_no_of_user,
          direct_no_of_agent: data?.direct_no_of_agent,
          direct_no_of_user: data?.direct_no_of_user
        })
      })
    }
    return () => {
      if (socket?.connected) {
        socket.off("RECEIVE_AGENT_UPDATE")
      }
    }
  }, [session, socket?.connected])



  const notify_low_balance = (current_holding, notify_amount)=>{
    if (current_holding < notify_amount && notify_amount ) {
      notifyHoldingAmount(ConvertKRlocalString(notify_amount));
    }
  }

  useEffect(() => {
    if (session?.user) {
      (async () => {
        try {
          let response = await agent.findById(session?.user?.id)
          const { data } = response;
          let total = data?.data?.wallet[data?.data?.currency_type]
          setRealtimeStatus(total)
          setNumberOfUsers({
            downline_no_of_agent: data?.data?.downline_no_of_agent,
            downline_no_of_user: data?.data?.downline_no_of_user,
            direct_no_of_agent: data?.data?.direct_no_of_agent,
            direct_no_of_user: data?.data?.direct_no_of_user
          })
          notify_low_balance(total?.balance, data?.data?.notify_amount)
        } catch (error) {
          console.log("error", error)
        }
      })()
    }
  }, [session])

  const handleChnagePassModal = () => {
    setChangePassModal((val) => !val)
  }

  const resetpassword = async (values) => {
    try {
      let obj = {
        password: values?.resetPass
      }
      let res = await agent.updateAgent(obj);
      if (res?.data?.data?.status) {
        notify(t("Admin password changed successfully."), "success")
      }
      if (res?.error) {
        toast.error(res?.error?.message);
      }
      formik?.resetForm()
    } catch (error) {
      console.error(error);
    } finally {
      setChangePassModal(false)
    }
  }

  useEffect(() => {
    const result = window.matchMedia("(max-width: 991px)");
    if (result.matches) {
      setMatchMedia(true)
    }
  }, [])

  const handleDotMenu = () => {
    setShowDotMenu(!showDotMenu)
  }

  const formik = useFormik({
    initialValues: {
      resetPass: "",
      repeat_password: ""
    },
    validate: values => {
      const errors = {};

      if (!values.resetPass) {
        errors.resetPass = t('Please enter the password.');
      }
      if (values.resetPass && values?.resetPass?.length < 4) {
        errors.resetPass = t('Password have minimum 4 characters.');
      }
      if (!values.repeat_password) {
        errors.repeat_password = t('Please enter the repeat password.');
      }
      if (values.repeat_password && values.repeat_password !== values.resetPass) {
        errors.repeat_password = t('Repeat password does not match.');
      }
      return errors;
    },
    onSubmit: values => {
      resetpassword(values);
    },
  });

  const sidebarTogglerHandler = () => {
    document.body.classList.toggle("sidebar_toggle");
  }


  return (
    <>
      <div className='admin_header'>
        <header>
          <div className="logo_toggler">
            <button className='menu_toggler_btn' type="button" onClick={sidebarTogglerHandler}>
              <span></span>
              <span></span>
            </button>
            <Link to="/" className='logo'>
              <span className=''>
                {t(process.env.REACT_APP_NAME)}
              </span>
            </Link>
          </div>
          <div className="avtar_notification" id={showDotMenu ? 'showBox' : 'hideBox'}>
            <div className="allnots">
              <Button onClick={handleDotMenu}>
                <span></span>
                <span></span>
                <span></span>
              </Button>
            </div>
            <div className="dot_wrapper" id={matchMedia ? 'hidebox' : 'showbox'}>
              <div className="dot_customBtn">
                <Button variant="primary" className='customBtn' >
                  {t("Available Balance")} <Badge bg="danger">{ConvertKRlocalString(realtimeStatus?.balance) ?? 0}</Badge>
                </Button>
              </div>
              {/* <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Direct Agent Holding Amount")} <Badge bg="danger">{ConvertKRlocalString(realtimeStatus?.direct_agent_holding_balance) ?? 0}</Badge>
                </Button>
              </div> */}
              <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Sub Agent Holding Amount")} <Badge bg="danger">{ConvertKRlocalString(realtimeStatus?.downline_agent_holding_balance) ?? 0}</Badge>
                </Button>
              </div>
              <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Number of Sub Agents")} <Badge bg="danger">{ConvertKRlocalString(numberOfUsers?.downline_no_of_agent) ?? 0}</Badge>
                </Button>
              </div>
              <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Number of sub Users")} <Badge bg="danger">{ConvertKRlocalString(numberOfUsers?.downline_no_of_user) ?? 0}</Badge>
                </Button>
              </div>
              {/* <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Direct Number of Agents")} <Badge bg="danger">{ConvertKRlocalString(numberOfUsers?.direct_no_of_agent) ?? 0}</Badge>
                </Button>
              </div> */}
              {/* <div className="dot_customBtn">
                <Button variant="primary" className='customBtn'>
                  {t("Direct Number of Users")} <Badge bg="danger">{ConvertKRlocalString(numberOfUsers?.direct_no_of_user) ?? 0}</Badge>
                </Button>
              </div> */}
            </div>
            <div className='admin_language_select launguages_drop_down'>
              <Select
                size="small"
                value={lang}
                onChange={(e) => changelanguage(e.target.value)}>
                <MenuItem value={"en"}>ENG</MenuItem>
                <MenuItem value={"ko"}>KOR</MenuItem>
              </Select>
            </div>
            <div className="notification_btn avatar_user">
              <Dropdown>
                <Dropdown.Toggle>
                  <span className='me-2'>{session?.user?.agent_id}</span>
                  <Avatar className='admin_avatar' src="/broken-image.jpg" />
                </Dropdown.Toggle>
                <Dropdown.Menu className="dropdownblock">
                  <Dropdown.Item onClick={handleChnagePassModal}>{t("Change Password")}</Dropdown.Item>
                  <Dropdown.Item onClick={() => auth?.endSession()}>{t("Logout")}</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </header>
      </div>

      <Modal className='cm_admin_modal small_modal' centered show={changePassModal} onHide={handleChnagePassModal}>
        <div className="modal_header">
          <button className='modal_closeBtn' type="button" onClick={handleChnagePassModal} >
            <img src={close_icon} alt="close_icon" />
          </button>
          <h3 className='modal_title'>{t("Enter New Password")}</h3>
        </div>
        <div className="modal_body">
          <form onSubmit={formik.handleSubmit} >
            <div className="modal_inner">
              <div className="mt-2">
                <label className="">{t("New Password")} :</label>
                <div className="password_block">
                  <input
                    type={!newPasswordHide ? "password" : "text"}
                    className="cm_input" name="resetPass" placeholder={t("New Password")} onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.resetPass} />
                  {
                    newPasswordHide ?
                      <button onClick={newPasswordHideToggler} type="button">
                        <img src={showPassword} alt="showpassword" />
                      </button>
                      :
                      <button onClick={newPasswordHideToggler} type="button">
                        <img src={hidePassword} alt="hidepassword" />
                      </button>
                  }
                </div>
              </div>
              {formik.touched.resetPass && formik.errors.resetPass ? <div className='text-danger'>{formik.errors.resetPass}</div> : null}
              <div className="mt-3">
                <label className="">{t("Repeat Password")}:</label>
                <div className="password_block">
                  <input 
                    type={!repeatPasswordHide ? "password" : "text"}
                    className="cm_input" name="repeat_password" placeholder={t("Repeat Password")} onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.repeat_password} />
                  {
                    repeatPasswordHide ?
                      <button onClick={repeatPasswordHideToggler} type="button">
                        <img src={showPassword} alt="showpassword" />
                      </button>
                      :
                      <button onClick={repeatPasswordHideToggler} type="button">
                        <img src={hidePassword} alt="hidepassword" />
                      </button>
                  }
                </div>
              </div>
              {formik.touched.repeat_password && formik.errors.repeat_password ? <div className='text-danger'>{formik.errors.repeat_password}</div> : null}
              <div className="d-flex justify-content-center gap-2 mt-3">
                <button className='customBtn' type="submit">{t("Confirm")}</button>
                <button className='customBtn' type="button" onClick={handleChnagePassModal}>{t("Check")}</button>
              </div>
            </div>
          </form>
        </div>
      </Modal>
    </>
  )
}
export default AdminHeader