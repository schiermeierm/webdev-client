import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const LAB6_API = `${HTTP_SERVER}/lab6`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export type ConnectionStatus = {
  mongo: boolean;
  state: string;
  connectionStringConfigured: boolean;
  database: string | null;
  note: string;
};
export type Todo = { _id: string; title: string; description?: string; completed: boolean };
export type User = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
};

export const fetchStatus = async (): Promise<ConnectionStatus> => {
  const { data } = await axios.get(`${LAB6_API}/status`);
  return data;
};

export const findTodos = async (completed?: boolean): Promise<Todo[]> => {
  const params = completed === undefined ? {} : { completed };
  const { data } = await axios.get(`${LAB6_API}/todos`, { params });
  return data;
};
export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const { data } = await axios.post(`${LAB6_API}/todos`, todo);
  return data;
};
export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const { data } = await axios.put(`${LAB6_API}/todos/${todo._id}`, todo);
  return data;
};
export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${LAB6_API}/todos/${todoId}`);
  return data;
};

export const findUsers = async (filters: { role?: string; name?: string }): Promise<User[]> => {
  const params: Record<string, string> = {};
  if (filters.role) params.role = filters.role;
  else if (filters.name) params.name = filters.name;
  const { data } = await axios.get(USERS_API, { params });
  return data;
};
export const createUser = async (user: Partial<User> & { password: string }): Promise<User> => {
  const { data } = await axios.post(USERS_API, user);
  return data;
};
export const deleteUser = async (userId: string) => {
  const { data } = await axios.delete(`${USERS_API}/${userId}`);
  return data;
};
