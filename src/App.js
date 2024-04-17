import React from "react";
import { DataQuery } from "@dhis2/app-runtime";
import "./App.module.css";
import { HashRouter, Routes, Route } from "react-router-dom";
import { createUseStyles } from "react-jss";
import Layout from "./Layouts/Layout";
import { ConfigProvider } from "antd";
import "./customs.css";

const useStyles = createUseStyles({
  "@global": {
    "svg.checked.disabled": {
      fill: "#D7D8D8 !important",
      "& .background": {
        fill: "#D7D8D8 !important",
      },
    },
  },
});

const defaultData = {
  borderRadius: 6,
  colorPrimary: "rgb(0,103,185)",
  Button: {
    colorPrimary: "rgb(0,103,185)",
  },
};

const query = {
  me: {
    resource: "me",
    params: {
      fields: "id,displayName,username,organisationUnits[id,name]",
    },
  },
};

const MyApp = () => {
  const classes = useStyles();
  return (
    <HashRouter>
      <div className={classes.root}>
        <DataQuery query={query}>
          {({ error, loading, data }) => {
            if (error) return <span>ERROR</span>;
            if (loading) return <span>...</span>;
            return (
              <ConfigProvider
                theme={{
                  token: {
                    colorPrimary: defaultData.colorPrimary,
                    borderRadius: defaultData.borderRadius,
                  },
                  components: {
                    Button: {
                      colorPrimary: defaultData.Button?.colorPrimary,
                      algorithm: defaultData.Button?.algorithm,
                    },
                  },
                }}
              >
                <Routes>
                  <Route
                    path="/*"
                    user={data}
                    element={<Layout user={data} />}
                  />
                </Routes>
              </ConfigProvider>
            );
          }}
        </DataQuery>
      </div>
    </HashRouter>
  );
};

export default MyApp;
