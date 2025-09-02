import axios from 'axios';

const serverUrl = 'http://localhost:3000/api' 
const client = axios.create({ baseURL: `${serverUrl}` });


const request = async ({method = 'GET', data = null ,  ...options }: any) => {
    try {
        let response;
        switch (method) {
            case 'POST':
                response = await client.post(options.url, data, options);
                break;
            case 'DELETE':
                response = await client.delete(options.url, { data, ...options });
                break;
            default:
                response = await client({ ...options, method });
                break;
        }
        return response;
    } catch (error) {
        // Optionally catch errors and add some additional logging here
        return Promise.reject(error)
    }

}

export default request;