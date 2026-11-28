import React from 'react'
import './admin_sidebar.css'
import Accordion from 'react-bootstrap/Accordion';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useLinks from '../../sidebar_routes';
import { useUser } from '../../../_context/adminSearch.context';
import Badge from 'react-bootstrap/Badge';
import PropTypes from 'prop-types';

const AdminSidebar = ({ realtimeUpdate }) => {
  const links = useLinks(); 
  let { t } = useTranslation();
  const { filter } = useUser();
  const sidebarTogglerHandler = () => {
    document.body.classList.remove("sidebar_toggle");
  }

  let value = filter !== null ? filter?.name?.toLowerCase() : ""
  const filteredLinks = links?.filter((list) => {
    const listName = list?.name?.toLowerCase();
    return listName?.includes(value);
  });

  function getBadgeStatus(list) {
    if (list?.have_dot === true) {
      if (list?.name === "Customer Center" && realtimeUpdate?.total_unread_inquiry !== 0) {
        return <Badge pill bg="danger">{realtimeUpdate?.total_unread_inquiry}</Badge>
      }
    }
    return null
  }

  function getSubmenulink(list) {
    if (list?.have_dot === true) {
      if (list?.name === "Deposit Request" && realtimeUpdate?.total_deposit_request !== 0) {
        return <Badge pill bg="danger">{realtimeUpdate?.total_deposit_request}</Badge>
      }
      if (list?.name === "Withdrawals Request" && realtimeUpdate?.total_withdraw_request !== 0) {
        return <Badge pill bg="danger">{realtimeUpdate?.total_withdraw_request}</Badge>
      }
      if (list?.name === "Member waiting for approval" && realtimeUpdate?.total_waiting_users !== 0) {
        return <Badge pill bg="danger">{realtimeUpdate?.total_waiting_users}</Badge>
      }
    }
    return null
  }

  return (
    <div className='admin_sidebar'>
      <div className="admin_accordian">
        <Accordion className=''>
          {
            filteredLinks?.map((list) => {
              return (
                <Accordion.Item key={list?.id} eventKey={list?.id} className={list?.hasInnerMenu === true ? "hasmenu" : ""}>
                  <Accordion.Header className={list?.hasInnerMenu === true ? "hasmenu" : "Nomenu"} >
                    {
                      list?.hasInnerMenu === false ?
                        <NavLink to={list.path} onClick={sidebarTogglerHandler}>
                          <div className="svgIcon">
                            {list?.icon}
                          </div>
                          <span className='text-truncate'>
                            {t(list?.name)}
                          </span>
                          {getBadgeStatus(list)}
                        </NavLink>
                        :
                        <>
                          <div className="svgIcon">
                            {list?.icon}
                          </div>
                          <span className='text-truncate'>
                            {t(list?.name)}
                          </span>
                        </>
                    }
                  </Accordion.Header>
                  {
                    list?.hasInnerMenu ?
                      <Accordion.Body>
                        <ul>
                          {
                            list?.embedded?.map((items) => {
                              return (
                                <li key={items?.id}>
                                  <NavLink className='text-truncate' onClick={sidebarTogglerHandler} to={items?.path}>{t(items?.name)}
                                    {getSubmenulink(items)}
                                  </NavLink>
                                </li>
                              )
                            })
                          }
                        </ul>
                      </Accordion.Body>
                      :
                      null
                  }
                </Accordion.Item>
              )
            })
          }
        </Accordion>
      </div>
    </div>
  )
}

AdminSidebar.propTypes = {
  realtimeUpdate: PropTypes.object.isRequired,
};

export default AdminSidebar