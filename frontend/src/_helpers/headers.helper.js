// import cookies from "js-cookie"
function headers(token) {
 
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
    // "custom-language" : cookies.get(`${process.env.REACT_APP_NAME}_lang`) || 'ko',
    "custom-language" : localStorage.getItem(`${process.env.REACT_APP_NAME}_lang`) || 'ko',
  };
}
export default headers;
