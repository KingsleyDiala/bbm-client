import axios from 'axios';

// Content types
axios.defaults.headers.post['Content-Type'] =
  'application/x-www-form-urlencoded';
axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL as string;

// Confidential
const AUTH_SESSION_KEY = process.env.NEXTAUTH_SECRET as string;

// Capturing errors
// axios.interceptors.response.use(
//   (response) => {
//     return response;
//     // });
//   },
//   (error: any) => {
//     let message: string;
//     // Any response outside of 2xx causes this code to render
//     if (error && error.response) {
//       switch (error.response.status) {
//         case 401:
//           // message = "401: Invalid credentials / unauthorized";
//           message = error.response.data['message'];
//           break;
//         case 403:
//           // message = '403: Access forbidden';
//           message = error.response.data['message'];
//           break;
//         case 404:
//           // message = '404: Sorry, the data you are looking for cannot be found.';
//           message = error.response.data['message'];
//           break;
//         case 400:
//           message = error.response.data['message'];
//           // message = '400: Bad Request, Try again!';
//           break;
//         case 409:
//           // message = '409: The request could not be completed due to a conflict with existing data.';
//           message = error.response.data['message'];
//           break;
//         default: {
//           message =
//             (error.response.data && error.response.data['message']) ||
//             error.message ||
//             'An error occurred';
//         }
//       }
//     } else {
//       // Handle cases where error.response is not defined
//       message = error.message || 'An error occurred';
//     }

//     return message;
//   }
// );

// Sets the Authorization
const setAuthorization = (token: string | null) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  } else delete axios.defaults.headers.common['Authorization'];
};

// Get user with session key
export const getUserFromCookie = async () => {
  const user =
    typeof window != 'undefined' ? await fetch('/api/auth/session') : null;
  return user ? (typeof user == 'object' ? user : JSON.parse(user)) : null;
};

class ApiCore {
  // Fetches data from given url
  get = async (url: string, params: any) => {
    let response;
    if (params) {
      var queryString = params
        ? Object.keys(params)
            .map((key) => key + '=' + params[key])
            .join('&')
        : '';
      response = await axios.get(`${url}?${queryString}`, params);
    } else response = await axios.get(`${url}`, params);

    return response;
  };

  // Fetches file from given url
  getFile = async (url: string, params: any) => {
    let response: any;
    if (params) {
      var queryString: string = Object.keys(params)
        .map((key) => key + '=' + params[key])
        .join('&');

      response = await axios.get(`${url}?${queryString}`, {
        responseType: 'blob',
      });
    } else response = await axios.get(`${url}`, { responseType: 'blob' });

    return response;
  };

  // Make multiple api requests
  getMultiple = (urls: string, params: any) => {
    const reqs: Promise<any>[] = [];
    var queryString = Object.keys(params)
      .map((key) => key + '=' + params[key])
      .join('&');

    for (const url of urls) {
      return reqs.push(axios.get(`${url}?${queryString}`));
    }

    return axios.all(reqs);
  };

  // Post given data to url (Create new resource)
  create = async (url: string, data: any) => {
    try {
      const response = await axios.post(url, data);
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Updates patch data (Partial Changes)
  updatePatch = (url: string, data: any) => {
    return axios.patch(url, data);
  };

  // Update Data (replace resource)
  update = (url: string, data: any) => {
    return axios.put(url, data);
  };

  // Delete resource
  delete = (url: string) => {
    return axios.delete(url);
  };

  // Create new data with file
  createWithFile = (url: string, data: any) => {
    const formData = new FormData();

    for (const x in data) {
      return formData.append(x, data[x]);
    }
    const config: any = {
      headers: {
        ...axios.defaults.headers,
        'content-type': 'multipart/form-data',
      },
    };
    return axios.post(url, formData, config);
  };

  // Patch/Update data in given url
  updateWithFile = (url: string, data: any) => {
    const formData = new FormData();

    for (const x in data) {
      return formData.append(x, data[x]);
    }
    const config: any = {
      headers: {
        ...axios.defaults.headers,
        'content-type': 'multipart/form-data',
      },
    };

    return axios.put(url, formData, config);
  };

  // Set Logged in user
  setLoggedInUser = (session: string) => {
    if (session && typeof window != 'undefined') {
      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } else {
      typeof window != 'undefined' &&
        sessionStorage.removeItem(AUTH_SESSION_KEY);
    }
  };

  // Get logged in user
  getLoggedInUser = () => {
    return getUserFromCookie();
  };
}

// Check if token available in session
const user: any = getUserFromCookie();
if (user) {
  const { refreshToken } = user;
  if (refreshToken) setAuthorization(refreshToken);
}

export { ApiCore, setAuthorization };
