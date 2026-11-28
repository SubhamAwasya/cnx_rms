import React, { useState } from 'react'
import { Modal } from 'react-bootstrap';
import { notify } from '../../../_helpers/notify';
import { useTranslation } from 'react-i18next';
import useServiceContextHook from '../../../_hooks/service.context.hook';
import close_icon from '../../_shared/images/close_icon.svg'

const CancelMatchModal = ({ cancelMatchModal, handleCloseCancelMatch, cancelMatch, handleCancelMatch }) => {

  const { services: { betting } } = useServiceContextHook();
  let { t } = useTranslation();
  const [matchCancelLoading, setMatchCancelLoading] = useState(false)

  const handleSubmitCancelMatch = async () => {
    try {
      setMatchCancelLoading(true)
      let payload = {
        bet_id: cancelMatch?.bet_id,
      }
      let response = await betting.cancelMatchAPI(payload)
      const { data, error } = response;
      if (data) {
        notify(t(data?.message), "success")
      } else {
        notify(t(error?.message), "error")
      }
    } catch (error) {
      console.log("error", error)
    } finally {
      setMatchCancelLoading(false)
      handleCloseCancelMatch();
    }
  }

  return (
    <Modal className="cm_admin_modal small_modal" centered show={cancelMatchModal} onHide={handleCancelMatch} >
      <div className="modal_header">
        <button className="modal_closeBtn" onClick={handleCancelMatch}>
          <img src={close_icon} alt="close_icon" />
        </button>
        <h3 className='modal_title'>{t("Alert !")}</h3>
      </div>
      <div className="modal_body">
        <div className="modal_inner">
          <p className='text-left'>{t("Are you sure to cancel the bet ?")}</p>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button type="button" className='customBtn' disabled={matchCancelLoading} onClick={handleSubmitCancelMatch}>{t("Confirm")}</button>
            <button type="button" className='customBtn' onClick={handleCloseCancelMatch}>{t("Cancel")}</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}


export default CancelMatchModal;