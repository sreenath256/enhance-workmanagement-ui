import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Button, message } from 'antd';
import baseURL from '../../api/baseURL';
import moment from 'moment';

const { Option } = Select;

const BillingForm = ({ initialValues, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  console.log('Initial values:', initialValues);
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        ...initialValues,
        amount: initialValues.amount || 0, // Ensure amount has a value
        createdDate: initialValues.createdDate ? null : null,
        expiryDate: initialValues.expiryDate ? null : null
      });
    } else {
      form.resetFields(); // optional: resets when switching from edit to create
    }
  }, [initialValues]); // removed form from dependency array

  // Improved currency parser
  const currencyParser = (value) => {
    try {
      if (!value) return 0;
      return parseFloat(value.replace(/[^\d.]/g, ''));
    } catch (e) {
      return 0;
    }
  };


  const onFinish = async (values) => {
    setLoading(true);
    try {
      console.log('Submitting form with values:', values);
      const formattedValues = {
        ...values,
        amount: values.amount || 0, // Ensure amount is never undefined
        createdDate: values.createdDate?.toISOString(),
        expiryDate: values.expiryDate?.toISOString()
      };

      if (initialValues) {
        await baseURL.put(`/billings/${initialValues._id}`, formattedValues);
        message.success('Billing record updated successfully');
      } else {
        await baseURL.post('/billings', formattedValues);
        message.success('Billing record created successfully');
      }
      onSuccess();
    } catch (error) {
      console.error('Error submitting form:', error);
      message.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        type: 'domain',
        amount: 0,
      }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: 'Please enter a name' }]}
      >
        <Input placeholder="e.g., MyAwesomeSite.com" />
      </Form.Item>

      <Form.Item
        name="type"
        label="Type"
        rules={[{ required: true }]}
      >
        <Select>
          <Option value="domain">Domain</Option>
          <Option value="website">Website</Option>
          <Option value="server">Server</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="link"
        label="Link"
      >
        <Input placeholder="https://example.com" />
      </Form.Item>

      <Form.Item
        name="amount"
        label="Amount"
        rules={[
          {
            required: true,
            message: 'Please enter an amount'
          },
          {
            validator: (_, value) => {
              if (value === undefined || value === null) {
                return Promise.reject('Please enter a valid amount');
              }
              return Promise.resolve();
            }
          }
        ]}
      >
        <InputNumber
          min={0}
          step={0.01}
          style={{ width: '100%' }}
          formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={currencyParser}
        />
      </Form.Item>

      <Form.Item
        name="createdDate"
        label="Created Date"
      >
        <DatePicker
          placeholder={
            initialValues?.createdDate
              ? moment(initialValues.createdDate).format('YYYY-MM-DD')
              : 'Select a date'
          }
          style={{ width: '100%' }}
          defaultValue={
            initialValues?.createdDate
              ? moment(initialValues.createdDate)
              : null
          }
        />
      </Form.Item>

      <Form.Item
        name="expiryDate"
        label="Expiry Date"
      >
        <DatePicker
          placeholder={
            initialValues?.expiryDate
              ? moment(initialValues.expiryDate).format('YYYY-MM-DD')
              : 'Select a date'
          }
          style={{ width: '100%' }}
          defaultValue={
            initialValues?.expiryDate
              ? moment(initialValues.expiryDate)
              : null
          }

        />
      </Form.Item>

      <Form.Item
        name="notes"
        label="Notes"
      >
        <Input.TextArea rows={3} />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          {initialValues ? 'Update' : 'Create'}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default BillingForm;