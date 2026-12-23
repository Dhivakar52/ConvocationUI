import { ConfigProvider } from "antd";
import { Provider } from "react-redux";
import "./App.css";
import RootRouter from "./routes/RootRouter";
import store from "./redux/store";

function App() {
  return (
    <Provider store={store}>
      <ConfigProvider
        theme={{
          token: {
            fontFamily: '"Geist", sans-serif',
          },
          components: {
            Tag: {
              borderRadiusSM: 4,
            },
          },
        }}
      >
        <RootRouter />
      </ConfigProvider>
    </Provider>
  );
}

export default App;
