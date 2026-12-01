// /**
//  * Universal API Caller - Supports both promise callbacks and async/await
//  * @param {object} config - { method, url, payload, params, headers }
//  * @param {function} [callback] - Optional callback (err, data)
//  */
// export function APICALLS(config, callback) {
//     // Set up request
//     const { method = 'GET', url, payload, params, headers = {} } = config;
    
//     const request = {
//       method: method.toUpperCase(),
//       headers: {
//         'Content-Type': 'application/json',
//         ...headers
//       }
//     };
  
//     // Add auth token if exists
//     const token = localStorage.getItem('authToken');
//     if (token) {
//       request.headers.Authorization = `Bearer ${token}`;
//     }
  
//     // Add payload for POST/PUT/PATCH
//     if (payload && ['POST', 'PUT', 'PATCH'].includes(request.method)) {
//       request.body = JSON.stringify(payload);
//     }
  
//     // Build URL with params
    
//      const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true' 
//         ? 'http://128.185.150.51:8000/api' 
//         : 'http://localhost:8000/api';
    
//     // Rest of your existing code
//     let requestUrl = `${baseURL}${url}`;
//     // let requestUrl = `${url}`;
//     // if (params) {
//     //   const query = new URLSearchParams(params).toString();
//     //   requestUrl += `?${query}`;
//     // }
  
//     // Execute fetch
//     console.log(requestUrl,request)
//     const promise = fetch(requestUrl, request)
//       .then(async response => {
//         if (!response.ok) {
//           const error = new Error(`HTTP error! status: ${response.status}`);
//           error.response = response;
//           throw error;
//         }
//         return response.json();
//       })
//       .catch(error => {
//         if (error.response?.status === 401) {
//           window.location.href = '/login';
//         }
//         throw error;
//       });
  
//     // Support both callback and promise styles
//     if (callback && typeof callback === 'function') {
//       promise.then(data => callback(null, data)).catch(err => callback(err, null));
//     } else {
//       return promise;
//     }
//   }





// src/utils/apicall.jsx
/**
 * Universal API Caller - supports callback and promise/await
 * config: { method, url, payload, params, headers }
 * callback: optional (err, data)
 */
export function APICALLS(config, callback) {
  const { method = 'GET', url = '/', payload, params, headers = {} } = config;
  const reqMethod = method.toUpperCase();

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  const token = localStorage.getItem('authToken') || localStorage.getItem('employeeToken');
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const request = {
    method: reqMethod,
    headers: reqHeaders,
  };

  if (payload && ['POST', 'PUT', 'PATCH'].includes(reqMethod)) {
    request.body = JSON.stringify(payload);
  }

  // Use Vite env to detect dev server mode
  const isDevServer = import.meta.env.VITE_APP_DEVSERVER === 'true';
  // If you want to override dev host, set VITE_DEV_API_HOST in .env
  const devHost = import.meta.env.VITE_DEV_API_HOST || (import.meta.env.VITE_FILE_BASE_URL || "http://localhost:8003");
  // Production must use relative '/api' so the browser calls same origin (Caddy will proxy it).
  const baseURL = import.meta.env.VITE_API_BASE_URL || (isDevServer ? `${devHost}/api` : `/api`);

  let requestUrl = baseURL + (url.startsWith('/') ? url : `/${url}`);

  if (params && typeof params === 'object') {
    const q = new URLSearchParams();
    Object.keys(params).forEach(k => {
      const v = params[k];
      if (v !== undefined && v !== null) q.append(k, v);
    });
    const qStr = q.toString();
    if (qStr) requestUrl += (requestUrl.includes('?') ? '&' : '?') + qStr;
  }

  const promise = fetch(requestUrl, request)
    .then(async (res) => {
      const text = await res.text();
      let data;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (e) {
        data = text;
      }

      if (!res.ok) {
        const err = new Error(`HTTP error! status: ${res.status}`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    })
    .catch((err) => {
      if (err?.status === 401) {
        window.location.href = '/login';
      }
      throw err;
    });

  if (typeof callback === 'function') {
    promise.then(d => callback(null, d)).catch(e => callback(e, null));
  } else {
    return promise;
  }
}
