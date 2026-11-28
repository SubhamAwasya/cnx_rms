import React, { useState } from 'react'
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

const CommonInputGroup = ({ input_lable, onChange }) => {
    let { t } = useTranslation();

    const [isValid, setIsValid] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');


    const handleInputChange = (e) => {
        const value = e.target.value;
        if ((value.startsWith('+') || value.startsWith('-')) && value !== '+0' && value !== '-0') {
            const numericValue = parseFloat(value);

            if (numericValue > -100 && numericValue <= +100) {
                setIsValid(true);
                setErrorMessage('');
                onChange(input_lable, value);
            } else {
                setIsValid(false);
                setErrorMessage('Value must be greater than 0 and less than or equal to 100');
            }
        } else if (value === '0' || value === '+0' || value === '-0') {
            setIsValid(false);
            setErrorMessage('Value cannot be 0');
        } else {
            setIsValid(false);
            setErrorMessage('Value must start with + or -');
        }
    };

    return (
        <div className='common_inputgroup'>
            <InputGroup className={`input_group_box ${isValid ? '' : 'border-danger'}`} size="sm">
                <InputGroup.Text>{t(input_lable)}</InputGroup.Text>
                <Form.Control type="text" onChange={handleInputChange} className={isValid ? '' : 'is-invalid'} />
                <br />
                {!isValid && <div className="invalid-feedback">{t(errorMessage)}</div>}
            </InputGroup>

        </div>
    );
};

CommonInputGroup.propTypes = {
    input_lable: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default CommonInputGroup;
