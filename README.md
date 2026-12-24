# Plandalf for React Admin

Setup guide with screenshots: https://plandalf.com/docs/frameworks/react-admin

Add a Buy button, an inline Checkout or a Deadline timer to a record. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

## Install

In your React Admin 5 app with React, React DOM and Material UI 7, install the release. Run the same install in the public server package if it has a separate package.json.

    npm install https://github.com/plandalf/ra-plandalf/releases/download/v1.0.0/ra-plandalf-1.0.0.tgz

Use nullable JSON properties on the record. In your resource file, put the inputs in a SimpleForm and the fields in a Datagrid or SimpleShowLayout.

```jsx
import { BuyInput, CheckoutInput, TimerInput, BuyField, CheckoutField, TimerField } from 'ra-plandalf';

const inputs = <>
  <BuyInput source="buy" />
  <CheckoutInput source="inline" />
  <TimerInput source="timer" />
</>;
const fields = [
  <BuyField key="buy" source="buy" label="Buy button" />,
  <CheckoutField key="inline" source="inline" label="Inline Checkout" />,
  <TimerField key="timer" source="timer" label="Deadline timer" />
];
```

Paste a Checkout link or enter a slug. Clear the link or the Deadline timer’s slug to remove that element. Keep null values in your data provider. The public helper accepts either the link or its last path segment.

## Shop settings

Add a route inside Admin and a link in your layout’s Menu. On small screens use the menu button in the app bar.

```jsx
import { CustomRoutes, CanAccess, Menu } from 'react-admin';
import { Route } from 'react-router-dom';
import ShoppingCart from '@mui/icons-material/ShoppingCart';
import { PlandalfSettings } from 'ra-plandalf';

const routes = <CustomRoutes>
  <Route path="/plandalf" element={<PlandalfSettings />} />
</CustomRoutes>;
const item = <CanAccess resource="plandalf" action="edit">
  <Menu.Item to="/plandalf" primaryText="Plandalf settings" leftIcon={<ShoppingCart />} />
</CanAccess>;
```

Implement authProvider.checkAuth and canAccess for action edit on resource plandalf. Enforce the same permission on the server and protect writes against cross-site requests. Implement dataProvider.getOne and update for resource plandalf with id "1". Return a record even before first save. Use the settings and validate functions from ra-plandalf/public to check writes on the server. See demo/server.mjs and demo/app.jsx.

The defaults are admin.plandalf.dev, Live and Load on every page off. Deadline timers need your shop’s host. For Test, add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

## Public pages

Create one helper per response. The public entry runs without React. Insert the returned HTML directly into the page body. Escape other content separately.

```js
import { page } from 'ra-plandalf/public';
const shop = {host:'YOUR-ORG.plandalf.dev',mode:'test',everywhere:false};
const p = page(() => shop); // Read your saved record here.
const content = p.element('buy', record.buy) +
  p.element('inline', record.inline) + p.element('timer', record.timer);
const footer = p.scripts();
```

Put the footer before the closing body tag on every template. Visitors load /js/plandalf-sdk.js asynchronously over HTTPS from your selected Plandalf host once on pages with elements, or on every page if enabled. The server sends no request to Plandalf. No API key is required. See [content security policy](https://plandalf.com/docs/help/troubleshooting#csp). Pass a nonce to scripts if needed.

Rebuild the app with npm run build and restart the server. To remove, take out the route, link, fields, inputs, imports and rendering calls, uninstall ra-plandalf, rebuild, restart and clear cached pages. Stored JSON can stay.

## Example

With Node 24 run npm test, then ./sandbox.sh start. Visit http://127.0.0.1:19094/admin/ as admin using .sandbox/admin.private. Run ./sandbox.sh stop when finished.

MIT. Tested with React Admin 5.15.9, React 19.3.1, Material UI 7.3.11 and Vite 7.3.8 on Node 24.15.0.
