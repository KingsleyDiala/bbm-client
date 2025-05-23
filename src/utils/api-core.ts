import axios from 'axios';

// Set default User-Agent to browser's if available
axios.defaults.headers.common['User-Agent'] =
  typeof window !== 'undefined' && navigator
    ? navigator.userAgent
    : 'BA-Business-Manager/1.0';

axios.defaults.headers.common['X-Client-User-Agent'] =
  'BA-Business-Manager/1.0';

// Content types
axios.defaults.headers.post['Content-Type'] = 'application/json';
// Remove default Content-Type header
delete axios.defaults.headers.post['Content-Type'];
// Set content type for JSON requests
axios.defaults.headers['Content-Type'] = 'application/json';
axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL as string;
axios.defaults.withCredentials = true;
axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*';
axios.defaults.headers.common['Access-Control-Allow-Methods'] =
  'GET,PUT,POST,DELETE,PATCH,OPTIONS';
axios.defaults.headers.common['Access-Control-Allow-Headers'] =
  'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Client-User-Agent';
axios.defaults.headers.common['Access-Control-Allow-Credentials'] = 'true';

// Confidential
const AUTH_SESSION_KEY = process.env.NEXTAUTH_SECRET as string;

// Sets the Authorization
const setAuthorization = (token: string | null) => {
  if (token) {
    // Add token to cookie
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    axios.defaults.headers.common['Accept'] = 'application/json';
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
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Updates patch data (Partial Changes)
  updatePatch = (url: string, data: any) => {
    return axios.patch(url, data, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  // Update Data (replace resource)
  update = (url: string, data: any) => {
    return axios.put(url, data, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  // Delete resource
  delete = (url: string, data?: any) => {
    return axios.delete(url, { data: data });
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
