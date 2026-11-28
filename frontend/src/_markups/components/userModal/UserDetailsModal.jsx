import React, { useEffect, useState } from 'react';
import { Modal, Tabs, Tab, Form, Badge } from 'react-bootstrap';
import DatePicker from 'react-datepicker'
import { useTranslation } from "react-i18next";;
import moment from 'moment-timezone';
import 'react-datepicker/dist/react-datepicker.css';
import searchIcon from '../../_shared/images/search_icon.svg'
import date_icon from '../../_shared/images/date_icon.svg'
import close_icon from '../../_shared/images/close_icon.svg'
import { bagdeColor, ConvertKRlocalString, SITUATION_BY_ID2 } from '../../../_helpers/utils.helper';
import useServiceContextHook from '../../../_hooks/service.context.hook';
import Pagination from '../pagination/Pagination';
import EmptyLoader from '../../_shared/components/empty_loader';
import CancelMatchModal from '../betting_setting/CancelMatchModal';
import { Link } from "react-router-dom";
import { notify } from '../../../_helpers/notify';
import CasinoLoader from '../../_shared/components/casinoTableLoader';



const UserDetailsModal = ({ userDetailModal, selectedUser, handleUserDetailCloseModal }) => {
  let { t } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState('en');

  const { services: { member, agent, betting, gameManagement }, lang } = useServiceContextHook();
  const pageSize = 100;
  const limit = 20;
  const [bettingList, setBettingList] = useState([]);
  const [selectUser, setSelectUser] = useState({});
  const [activeButton, setActiveButton] = useState("Entire");
  const [selectGameType, setSelectGameType] = useState("");
  const [isUserLoading, setIsUserLoading] = useState(false);
  const [isBetLoading, setIsBetLoading] = useState(false);
  const [cancelMatchModal, setCancelMatchModal] = useState(false)
  const [cancelMatch, setCancelMatch] = useState({ match_id: "", bet_id: "", odds_key: "" })

  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [gameList, setGameList] = useState([]);


  const totalPages = Math.ceil(totalCount / pageSize);


  const handlePageChange = (page) => {
    setCurrentPage(page);
  };


  const handleButtonClick = (button) => setActiveButton(button);

  const fetchSelectuserDetails = async (page) => {
    setIsUserLoading(true)
    try {
      let payload = {
        user_id: selectedUser?.user_id,
        agent_id: selectedUser?.agent_id
      }
      let response = await member.findSingleUser(payload)
      const { data } = response;
      setSelectUser(data?.data)
      // setTotalCount(data?.data?.totalCount)
    } catch (error) {
      console.log("error", error)
    } finally {
      setIsUserLoading(false)
    }
  }


  // bet history
  const [betHistoryLoading, _betHistoryLoading] = useState(false)
  const [startDate, setStartDate] = useState(new Date())
  const [endDate, setEndDate] = useState(new Date())

  
  const fetchBetHistoryData = async (page, filters) => {
    try {
      _betHistoryLoading(true)
      let payload = {
        page,
        user_id:selectUser?.user_id,
        start_date: moment(new Date(startDate)).startOf("day").format("YYYY-MM-DD HH:mm:ss"),
        end_date: moment(new Date(endDate)).endOf("day").format("YYYY-MM-DD HH:mm:ss"),
        limit,
        ...filters
      }
      let response = await agent.betHistoryData(payload);
      const { data, error } = response;
      if (data?.status) {
        setBettingList(data?.data?.rows)
        setTotalCount(data?.data?.totalCount);
      } else {
        notify(t(error?.message), "error")
      }
    } catch (error) {
      console.log("error", error)
    } finally {
      _betHistoryLoading(false)
    }
  }


  const handleSearchBetFilter = async () => {
    let filters = {};
    
    if(activeButton != "Entire"){
       if(activeButton == "Winning"){
        filters.type = "WIN"
       }else if(activeButton == "Loss"){
        filters.type = "LOSS"
       }else if(activeButton == "Cancel"){
        filters.type = "CANCEL"
       }else if(activeButton == "Refund"){
        filters.type = "REFUND"
       }
    }

    if(selectGameType){
      filters.game_type = selectGameType =="1" ? "live-casino":"slots"
    }
    
    await fetchBetHistoryData(1, filters);
  };

  const resetFilter = async () => {
    setStartDate(new Date())
    setEndDate(new Date())
    setSelectGameType("")
    setCurrentPage(1)
    setActiveButton("Entire")
    await fetchBetHistoryData(1, {})
  }



  useEffect(() => {
    const newLanguage = lang === 'en' ? 'en' : 'ko';
    setCurrentLanguage(newLanguage);
  }, [lang])

  const handleCancelMatch = (values, val) => {
    setCancelMatch({ ...cancelMatch, match_id: values?.match_id, bet_id: val?.bet_id, odds_key: values?.odds_key })
    setCancelMatchModal((val) => !val)
  }

  const handleCloseCancelMatch = () => {
    setCancelMatchModal((val) => !val)
  }






  // useEffect(() => {
  //   fetchBetHistoryData(currentPage);
  // }, [currentPage]);



  useEffect(() => {
    if (selectedUser !== "") {
      fetchSelectuserDetails(currentPage)
      // fetchBetHistoryData(currentPage);
    }
  }, [selectedUser, currentPage])

  function convertToCustomFormat(utcDateStr) {
    return moment.utc(utcDateStr).tz('Asia/Seoul').format('YYYY-MM-DD HH:mm:ss');
  }


  // Copy ID
  const handleCopy = (id) => {
    navigator.clipboard.writeText(id)
      .then(() => {
        notify(t('ID copied to clipboard!'), "success")
      })
      .catch(() => {
        notify(t('Failed to copy ID'));
      });
  };

  return (
    <>
      <Modal className="cm_admin_modal userdetailmodal" centered show={userDetailModal} onHide={handleUserDetailCloseModal}>
        <div className="modal_header">
          <button className="modal_closeBtn" onClick={handleUserDetailCloseModal}>
            <img src={close_icon} alt="close_icon" />
          </button>
          <h3 className="modal_title">{t("User Details")}</h3>
        </div>
        <div className="modal_body">
          <div className="admin_tab_section">
            <Tabs defaultActiveKey="Basic" id="uncontrolled-tab-example" className="mb-3">
              <Tab eventKey="Basic" title={t("Basic")}>
                <div className="edit_agent_form userDetail_tab">
                  <div className="table-responsive cm_table">
                    {isUserLoading ?
                      <div className="table_loader">
                        <CasinoLoader />
                      </div>
                      :
                      <table className="table">
                        <thead className='d-none'>
                          <tr>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>{t("User ID")}</td>
                            <td>{selectUser?.user_id}</td>
                          </tr>
                          <tr>
                            <td>{t("Agent ID")}</td>
                            <td>{selectUser?.agent_id}</td>
                          </tr>
                          <tr>
                            <td>{t("Currency Type")}</td>
                            <td>{selectUser?.currency_type}</td>
                          </tr>
                          <tr>
                            <td>{t("Money Hold")}</td>
                            <td>{ConvertKRlocalString(selectUser?.balance_amount ?? 0)}</td>
                          </tr>
                          <tr>
                            <td>{t("Bet Amount")}</td>
                            <td>{ConvertKRlocalString(selectUser?.bet_money ?? 0)}</td>
                          </tr>
                          <tr>
                            <td>{t("No of Bets")}</td>
                            <td>{ConvertKRlocalString(selectUser?.no_of_bet ?? 0)}</td>
                          </tr>
                          <tr>
                            <td>{t("Win/loss")}</td>
                            <td>{ConvertKRlocalString(selectUser?.profit_loss ?? 0)}</td>
                          </tr>
                          <tr>
                            <td>{t("Join Date")}</td>
                            <td>
                              {selectUser?.created_at
                                ? moment(selectUser?.created_at).tz("Asia/Seoul").format("YYYY-MM-DD, HH:mm:ss")
                                : "--"}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    }
                  </div>
                </div>
              </Tab>
              {/* <Tab eventKey="History" title={t("History")}>
                <div className='bet_management main_bet_page'>
                  <div className="content_inner_section">
                    <div className="inner_header_block">
                      <h6>{t('Betting History')}</h6>
                    </div>
                    <div className="admin_filter_block">
                      <div className="filter_left_block">
                        <div className="filter_button_wrapper">
                          <button className={`d-flex gap-2 align-items-center ${activeButton === 'Entire' ? 'active' : ''}`} onClick={() => handleButtonClick('Entire')}>
                            {t("Entire")}
                          </button>
                          <button className={`d-flex gap-2 align-items-center ${activeButton === 'Winning' ? 'active' : ''}`} onClick={() => handleButtonClick('Winning')}>
                            {t("Winning")}
                          </button>
                          <button className={`d-flex gap-2 align-items-center ${activeButton === 'Loss' ? 'active' : ''}`} onClick={() => handleButtonClick('Loss')}>
                            {t("Loss")}
                          </button>
                          <button className={`d-flex gap-2 align-items-center ${activeButton === 'Cancel' ? 'active' : ''}`} onClick={() => handleButtonClick('Cancel')}>
                            {t("Cancel")}
                          </button>
                          <button className={`d-flex gap-2 align-items-center ${activeButton === 'Refund' ? 'active' : ''}`} onClick={() => handleButtonClick('Refund')}>
                            {t("Refund")}
                          </button>
                        </div>
                      </div>
                      <div className="filter_right_block">
                        <Form.Select className='common_select' name="selectSearch" onChange={(e) => setSelectGameType(e.target.value)} value={selectGameType}>
                          <option value="">{t('Entire')}</option>
                          <option value="1">{t('Live')}</option>
                          <option value="0 ">{t('Slots')}</option>
                        </Form.Select>
                        <div className="date_picker_filter">
                          <div className="date_box position-relative">
                            <DatePicker
                              selected={startDate}
                              onChange={(date) => setStartDate(date)}
                              dateFormat="yyyy-MM-dd"
                              name="start_date"
                              placeholderText={t("YYYY-MM-DD")}
                              className='cm_input'
                              locale={currentLanguage}
                            />
                            <div className="date_icon">
                              <img src={date_icon} alt="date_icon" />
                            </div>
                          </div>
                          <span className='me-1 ms-1'>-</span>
                          <div className="date_box position-relative">
                            <DatePicker
                              selected={endDate}
                              onChange={(date) => setEndDate(date)}
                              dateFormat="yyyy-MM-dd"
                              name="end_date"
                              placeholderText={t("YYYY-MM-DD")}
                              className='cm_input'
                              locale={currentLanguage}
                            />
                            <div className="date_icon">
                              <img src={date_icon} alt="date_icon" />
                            </div>
                          </div>
                        </div>
                        <div className="common_searchbox_with_select">
                          <button className='customBtn searchbtn' type="button" onClick={handleSearchBetFilter}>
                            <img src={searchIcon} alt="searh_icon" />
                          </button>
                          <button className='customBtn' type="button" onClick={resetFilter}>{t("Reset")}</button>
                        </div>
                      </div>
                    </div>

                    <div className="table-responsive cm_table">
                      <table className='table'>
                        <thead>
                          <tr>
                            <th>{t('User')}</th>
                            <th>{t('Agent')}</th>
                            <th>{t('Game')}</th>
                            <th>{t('Betting time')}</th>
                            <th>{t('Processing time')}</th>
                            <th>{t('Round Id / Transaction Id')}</th>
                            <th>{t('Amount')}</th>
                            <th>{t('Action')}</th>
                          </tr>
                        </thead>

                        <tbody>
                          {betHistoryLoading ? (
                            <tr key="loading">
                              <td colSpan="20" className="p-0 pt-1">
                                <div className="table_loader">
                                  <EmptyLoader />
                                </div>
                              </td>
                            </tr>
                          ) : bettingList?.length > 0 ? (
                            bettingList?.map((val) => (
                              <React.Fragment key={val.transaction_id}>
                                <tr key={val?.id}>
                                  <td rowSpan={val?.details?.length || 1}><button className='hoverlink' onClick={() => handleUserDetailModal(val)}>{val?.casino_user}</button></td>

                                  <td>{val?.agent_name}</td>
                                  <td className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                      {val?.game_type && (
                                        <Badge bg="primary" style={{ borderRadius: '0.2' }}>
                                          {t(val?.game_category || "slots")}
                                        </Badge>
                                      )}
                                      {" "}
                                      {val?.vendor && (
                                        <Badge bg="success" style={{ borderRadius: '0.2' }}>
                                          {t(val?.vendor)}
                                        </Badge>
                                      )}
                                    </div>
                                    <span className="text-sm md:text-base truncate">{t(val?.game_name) || '-'}</span>
                                  </td>


                                  <td className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <Badge bg="primary" style={{ borderRadius: '0.2' }}>
                                        {t("Bet")}
                                      </Badge>
                                    </div>
                                    <span className="text-sm md:text-base truncate">{convertToCustomFormat(val?.created_at)}</span>
                                  </td>

                                  <td className="flex flex-col">
                                    {
                                      val?.type == "CANCEL"
                                        ?
                                        <span>
                                          {
                                            val?.description?.error_message
                                          }
                                        </span>
                                        :
                                        <>
                                          <div className="flex flex-wrap items-center gap-2">
                                            <Badge bg="success" style={{ borderRadius: '0.2' }}>
                                              {t("Success")}
                                            </Badge>
                                          </div>
                                          <span className="text-sm md:text-base truncate">{convertToCustomFormat(val?.process_date || val?.updated_at)}</span>
                                        </>
                                    }
                                  </td>


                                  <td className="flex flex-col">
                                    <div className="flex space-x-2 mb-1">
                                      {val?.round_id && (
                                        <>
                                          <button className='copyidbtn btn' onClick={() => { handleCopy(val?.round_id) }}>
                                            <svg width={20} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                                            </svg>
                                            <span className="text-blue me-1">{val?.round_id}</span>
                                          </button>
                                        </>
                                      )}
                                    </div>

                                    {val?.bet_transaction_id && (
                                      <>
                                        <button className='copyidbtn btn' onClick={() => { handleCopy(val?.bet_transaction_id) }}>
                                          <svg width={20} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                                          </svg>
                                          <span className="text-blue me-1">{val?.bet_transaction_id}</span>
                                        </button>
                                      </>
                                    )}
                                  </td>

                                  <td>
                                    <div className='d-flex flex-column gap-3'>
                                      <div className="d-flex justify-content-between">
                                        <span>{t("Bet Amount")}</span>
                                        <strong className="text-light ms-3">{ConvertKRlocalString(val?.bet_money || 0)} Pot</strong>
                                      </div>
                                      <div className="d-flex justify-content-between">
                                        <span>{t("Prize Amount")}</span>
                                        <strong className="text-light ms-3">{ConvertKRlocalString(val?.amount || 0)} Pot</strong>
                                      </div>
                                      <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.3)', paddingTop: '8px' }}
                                        className="d-flex justify-content-between">
                                        <span >{t("Profit & Loss")}</span>
                                        <strong className={`ms-3 ${val?.amount - val?.bet_money >= 0 ? 'text-success' : 'text-danger'}`}>
                                          {ConvertKRlocalString(val?.amount - val?.bet_money)} Pot
                                        </strong>
                                      </div>
                                    </div>
                                  </td>

                                  <td>
                                    <div className="result-link">
                                      <button
                                        className='customBtn'
                                        onClick={() => {
                                          handleOpenEH(val?.extra_history?.data, val?.vendor)
                                        }}>{t("Details")}</button>
                                    </div>

                                  </td>

                                </tr>

                              </React.Fragment>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="13" className="table_nodata">
                                {t("No record found!")}
                              </td>
                            </tr>
                          )}
                        </tbody>

                      </table>
                    </div>
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                </div>

              </Tab> */}

            </Tabs>
          </div>
        </div>
      </Modal>
      <CancelMatchModal cancelMatchModal={cancelMatchModal} handleCloseCancelMatch={handleCloseCancelMatch} cancelMatch={cancelMatch} handleCancelMatch={handleCancelMatch} />
    </>
  );
};

export default UserDetailsModal;
