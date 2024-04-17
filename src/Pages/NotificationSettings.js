import React, { useEffect, useState } from "react";
import Card from "../components/Card";
import { Button, Form, Input, Table } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { PencilSquareIcon } from "@heroicons/react/24/solid";
import { createUseStyles } from "react-jss";
import Modal from "../components/Modal";
import {
  getCountrySubscriptions,
  subScribeToNotifications,
  updateSubscriptionDetails,
} from "../api/notifications";
import Notification from "../components/Notification";

const useStyles = createUseStyles({
  cardFooter: {
    display: "flex",
    justifyContent: "flex-end",
    margin: "1rem",
  },
  buttonDanger: {
    backgroundColor: "#FD0C0B",
    color: "#fff",
    border: "none",
    marginRight: "5px",
  },
  buttonDisabled: {
    backgroundColor: "#E0E0E0",
    color: "#fff",
    border: "none",
    marginRight: "5px",
  },
  buttonSuccess: {
    backgroundColor: "#218838",
    color: "#fff",
    border: "none",
    marginRight: "5px",
  },

  iconSize: {
    width: "1rem",
    height: "1rem",
    color: "#0067b9",
  },
  tableGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gridGap: "1rem",
    "media (max-width: 768px)": {
      gridTemplateColumns: "repeat(1, 1fr)",
    },
  },
  add: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "1rem",
  },
});

export default function NotificationSettings({ user }) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalSubscriptions, setTotalSubscriptions] = useState(0);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [show, setShow] = useState(false);

  const classes = useStyles();
  const [form] = Form.useForm();

  const fetchSubscrpitionDetails = async () => {
    try {
      const data = await getCountrySubscriptions();
      setSubscriptions(data?.details);
      setTotalSubscriptions(data?.count);
    } catch (error) {
      setError("Failed to fetch subscription details");
    }
  };

  useEffect(() => {
    fetchSubscrpitionDetails();
  }, []);

  const columns = [
    {
      title: "Name",
      dataIndex: "firstName",
      key: "firstName",
      render: (_, data) => `${data?.firstName} ${data?.lastName}`,
      width: "33.33%",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: "33.33%",
    },
    {
      title: "Phone Number",
      dataIndex: "phone",
      key: "phone",
      width: "33.33%",
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, data) => (
        <div>
          <Button
            icon={<PencilSquareIcon className={classes.iconSize} />}
            onClick={() => {
              setShow(data);

              form.setFieldsValue({ ...data, phoneNumber: data.phone });
            }}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  const handleSubscribe = async (values) => {
    try {
      if (show?.id) {
        await updateSubscriptionDetails({
          ...values,
          id: show?.id,
          userId: user?.me?.id,
        });
        setSuccess("Subscription details updated successfully");
      } else {
        const payload = {
          ...values,
          userId: user?.me?.id,
        };
        const data = await subScribeToNotifications(payload);
        setSuccess("You have successfully subscribed to notifications");
      }

      setTimeout(() => {
        form.resetFields();
        setShow(false);
        setSuccess(null);
        fetchSubscrpitionDetails();
      }, 2000);
    } catch (error) {
      setError(error?.response?.data?.details || "Something went wrong");
    }
  };

  return (
    <Card title="NOTIFICATION SETTINGS" style={{ padding: 16 }}>
      {success && (
        <Notification
          status="success"
          message={success}
          onClose={() => setSuccess(null)}
        />
      )}
      {error && (
        <Notification
          status="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}
      <div>
        <div>
          <div className={classes.add}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setShow(true)}
            >
              Subscribe new user
            </Button>
          </div>
          <Table
            columns={columns}
            dataSource={subscriptions}
            pagination={{
              current: currentPage,
              total: totalSubscriptions,
              pageSize: 10,
              onChange: async (page) => {
                await fetchSubscrpitionDetails({
                  pageNo: page,
                });
                setCurrentPage(page);
              },
              hideOnSinglePage: true,
            }}
            bordered={true}
            size="small"
          />
        </div>

        <Modal
          title="Add Notification Subscription"
          open={show}
          onCancel={() => setShow(false)}
          onOk={() => form.submit()}
          type="info"
        >
          <Form layout="vertical" form={form} onFinish={handleSubscribe}>
            <Form.Item
              label="First Name"
              name="firstName"
              rules={[
                {
                  required: true,
                  message: "Please enter first name",
                },
              ]}
            >
              <Input placeholder="First name" />
            </Form.Item>
            <Form.Item
              label="Last Name"
              name="lastName"
              rules={[
                {
                  required: true,
                  message: "Please enter first name",
                },
              ]}
            >
              <Input placeholder="Last name" />
            </Form.Item>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                {
                  required: true,
                  message: "Please enter first name",
                },
              ]}
            >
              <Input placeholder="Email" />
            </Form.Item>
            <Form.Item
              label="Phone Number"
              name="phoneNumber"
              rules={[
                {
                  required: true,
                  message: "Please enter first name",
                },
              ]}
            >
              <Input placeholder="Phone" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </Card>
  );
}
