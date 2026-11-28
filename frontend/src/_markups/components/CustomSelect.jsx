import Select from "react-select";


export const CustomSelect = ({ options, value, onChange, placeholder }) => (
    <Select
      menuPortalTarget={document.body}
      styles={customStyles}
      options={options}
      value={options?.find(option => option.value === value)}
      onChange={(selectedOption) => onChange(selectedOption ? selectedOption.value : '')}
      placeholder={placeholder}
      menuPlacement="auto"
    />
  );
  
  const customStyles = {
    control: (base, state) => ({
      ...base,
      borderRadius: "5px",
      padding: "2px 10px",
      minHeight: "36px",
      width: "100%",
      fontSize: "16px",
      backgroundColor: "#171B1E",
      color: "#fff",
      border: "1px solid #424E58",
      boxShadow: state.isFocused ? "0 0 0 1px #4a90e2" : "none",
      "&:hover": { borderColor: "#4a90e2" }
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0px 8px",
      justifyContent: "flex-start"
    }),
    singleValue: (base) => ({
      ...base,
      color: "#fff",
      display: "flex",
      alignItems: "flex-start"
    }),
    input: (base) => ({
      ...base,
      color: "#fff"
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff",
      zIndex: 1000
    }),
    menuList: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff"
    }),
    option: (base, { isFocused }) => ({
      ...base,
      backgroundColor: isFocused ? "#4a90e2" : "#171B1E",
      color: "#fff"
    }),
    placeholder: (base) => ({
      ...base,
      color: "#aaa"
    }),
    noOptionsMessage: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff",
      padding: "10px",
      textAlign: "center"
    })
  };


  export const CustomSelectAddGames = ({ options, value, onChange, placeholder }) => (
    <Select
      menuPortalTarget={document.body}
      styles={{
        ...customStyles_add_games,
        menuPortal: base => ({ ...base, zIndex: 9999 })
      }}      
      options={options}
      value={options?.find(option => option.value === value)}
      onChange={(selectedOption) => onChange(selectedOption ? selectedOption.value : '')}
      placeholder={placeholder}
      menuPlacement="auto"
    />
  );

  const customStyles_add_games = {
    control: (base, state) => ({
      ...base,
      borderRadius: "5px",
      padding: "2px 10px",
      minHeight: "36px",
      width: "100%",
      fontSize: "16px",
      backgroundColor: "#171B1E",
      color: "#fff",
      border: "1px solid #424E58",
      boxShadow: state.isFocused ? "0 0 0 1px #4a90e2" : "none",
      "&:hover": { borderColor: "#4a90e2" }
      
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0px 8px",
      justifyContent: "flex-start"
    }),
    singleValue: (base) => ({
      ...base,
      color: "#fff",
      display: "flex",
      alignItems: "flex-start"
    }),
    input: (base) => ({
      ...base,
      color: "#fff"
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff",
      zIndex: 1000
    }),
    menuList: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff"
    }),
    option: (base, { isFocused }) => ({
      ...base,
      backgroundColor: isFocused ? "#4a90e2" : "#171B1E",
      color: "#fff"
    }),
    placeholder: (base) => ({
      ...base,
      color: "#aaa"
    }),
    noOptionsMessage: (base) => ({
      ...base,
      backgroundColor: "#171B1E",
      color: "#fff",
      padding: "10px",
      textAlign: "center"
    })
  };