import axios from 'axios';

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
    let payload = data;
    let headers = { 'Content-Type': 'application/json' };
    // If any value is a File, send only the file as FormData, rest as JSON in body
    if (
      data &&
      typeof data === 'object' &&
      Object.values(data).some((v) => v instanceof File)
    ) {
      // Separate file(s) and non-file fields
      const formData = new FormData();
      let hasFile = false;
      const jsonPayload: Record<string, any> = {};
      for (const key in data) {
        if (data[key] instanceof File) {
          formData.append(key, data[key]);
          hasFile = true;
        } else if (
          Array.isArray(data[key]) &&
          data[key].every((v: any) => v instanceof File)
        ) {
          data[key].forEach((file: File) => formData.append(key, file));
          hasFile = true;
        } else if (data[key] !== undefined && data[key] !== null) {
          jsonPayload[key] = data[key];
        }
      }
      if (hasFile) {
        // Attach non-file fields directly to FormData (not as a 'payload' key)
        for (const key in jsonPayload) {
          formData.append(
            key,
            typeof jsonPayload[key] === 'object'
              ? JSON.stringify(jsonPayload[key])
              : jsonPayload[key]
          );
        }
        payload = formData;
        headers = {
          ...axios.defaults.headers,
          'Content-Type': 'multipart/form-data',
        };
      } else {
        payload = jsonPayload;
      }
    }
    const response = await axios.post(url, payload, { headers });
    return response;
  };

  // Updates patch data (Partial Changes)
  updatePatch = (url: string, data: any) => {
    let payload = data;
    let headers = { 'Content-Type': 'application/json' };
    if (
      data &&
      typeof data === 'object' &&
      Object.values(data).some((v) => v instanceof File)
    ) {
      payload = new FormData();
      for (const key in data) {
        if (data[key] instanceof File) {
          payload.append(key, data[key]);
        } else if (
          Array.isArray(data[key]) &&
          data[key].every((v: any) => v instanceof File)
        ) {
          data[key].forEach((file: File) => payload.append(key, file));
        } else if (data[key] !== undefined && data[key] !== null) {
          payload.append(key, data[key]);
        }
      }
      headers = {
        ...axios.defaults.headers,
        'Content-Type': 'multipart/form-data',
      };
    }
    return axios.patch(url, payload, { headers });
  };

  // Update Data (replace resource)
  update = (url: string, data: any) => {
    let payload = data;
    let headers = { 'Content-Type': 'application/json' };
    if (
      data &&
      typeof data === 'object' &&
      Object.values(data).some((v) => v instanceof File)
    ) {
      // Separate file(s) and non-file fields
      const formData = new FormData();
      let hasFile = false;
      const jsonPayload: Record<string, any> = {};
      for (const key in data) {
        if (data[key] instanceof File) {
          formData.append(key, data[key]);
          hasFile = true;
        } else if (
          Array.isArray(data[key]) &&
          data[key].every((v: any) => v instanceof File)
        ) {
          data[key].forEach((file: File) => formData.append(key, file));
          hasFile = true;
        } else if (data[key] !== undefined && data[key] !== null) {
          jsonPayload[key] = data[key];
        }
      }
      if (hasFile) {
        for (const key in jsonPayload) {
          formData.append(
            key,
            typeof jsonPayload[key] === 'object'
              ? JSON.stringify(jsonPayload[key])
              : jsonPayload[key]
          );
        }
        payload = formData;
        headers = {
          ...axios.defaults.headers,
          'Content-Type': 'multipart/form-data',
        };
      } else {
        payload = jsonPayload;
      }
    }
    return axios.put(url, payload, { headers });
  };

  // Delete resource
  delete = (url: string, data?: any) => {
    return axios.delete(url, { data: data });
  };

  // Create new data with file
  createWithFile = (url: string, data: File[]) => {
    const formData = new FormData();

    for (const file of data) {
      formData.append('file', file);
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

    return axios.patch(url, formData, config);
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

  // Helper to create FormData from data object
  _createFormData = (data: any) => {
    const formData = new FormData();
    for (const key in data) {
      if (data[key] instanceof File) {
        formData.append(key, data[key]);
      } else if (
        Array.isArray(data[key]) &&
        data[key].every((v: any) => v instanceof File)
      ) {
        data[key].forEach((file: File) => formData.append(key, file));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    }
    return formData;
  };
}

// Check if token available in session
const user: any = getUserFromCookie();
if (user) {
  const { refreshToken } = user;
  if (refreshToken) setAuthorization(refreshToken);
}

export { ApiCore, setAuthorization };
