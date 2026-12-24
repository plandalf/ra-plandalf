import React from "react";
import { createRoot } from "react-dom/client";
import { Route } from "react-router-dom";
import {
  Admin,
  Resource,
  Layout,
  AppBar,
  Menu,
  CanAccess,
  CustomRoutes,
  List,
  Datagrid,
  TextField,
  Edit,
  SimpleForm,
  TextInput,
  Toolbar,
  SaveButton,
  required,
} from "react-admin";
import Cart from "@mui/icons-material/ShoppingCart";
import {
  BuyInput,
  CheckoutInput,
  TimerInput,
  BuyField,
  CheckoutField,
  TimerField,
  PlandalfSettings,
} from "ra-plandalf";

async function api(path, data) {
  const r = await fetch(
    "/api/" + path,
    data
      ? {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const value = await r.json();
  if (!r.ok) throw Error(value.message);
  return value;
}
const provider = {
  getList: async (resource) => {
    const data = await api(resource);
    return { data, total: data.length };
  },
  getOne: async (resource, { id }) => ({
    data: await api(resource + "/" + id),
  }),
  update: async (resource, { id, data }) => ({
    data: await api(resource + "/" + id, data),
  }),
};
const auth = {
  checkAuth: () => api("access"),
  checkError: () => Promise.resolve(),
  canAccess: async ({ action, resource }) =>
    (await api("access")).owner &&
    ["list", "edit", "show"].includes(action) &&
    ["pages", "plandalf"].includes(resource),
};
const Sidebar = () => (
  <Menu>
    <Menu.ResourceItem name="pages" />
    <CanAccess resource="plandalf" action="edit">
      <Menu.Item
        to="/plandalf"
        primaryText="Plandalf settings"
        leftIcon={<Cart />}
      />
    </CanAccess>
  </Menu>
);
const Bar = () => <AppBar userMenu={false} />;
const Shell = (props) => <Layout {...props} menu={Sidebar} appBar={Bar} />;
const Pages = () => (
  <List actions={false} pagination={false}>
    <Datagrid rowClick="edit" bulkActionButtons={false}>
      <TextField source="slug" sortable={false} />
      <TextField source="title" sortable={false} />
      <BuyField source="buy" label="Buy button" sortable={false} />
      <CheckoutField source="inline" label="Inline Checkout" sortable={false} />
      <TimerField source="timer" label="Deadline timer" sortable={false} />
    </Datagrid>
  </List>
);
const Editor = () => (
  <Edit mutationMode="pessimistic">
    <SimpleForm
      toolbar={
        <Toolbar>
          <SaveButton />
        </Toolbar>
      }
    >
      <TextInput source="title" validate={required()} fullWidth />
      <BuyInput source="buy" />
      <CheckoutInput source="inline" />
      <TimerInput source="timer" />
    </SimpleForm>
  </Edit>
);
createRoot(document.getElementById("root")).render(
  <Admin
    title="Aperture School"
    layout={Shell}
    dataProvider={provider}
    authProvider={auth}
    disableTelemetry
  >
    <Resource name="pages" list={Pages} edit={Editor} />
    <CustomRoutes>
      <Route path="/plandalf" element={<PlandalfSettings />} />
    </CustomRoutes>
  </Admin>,
);
