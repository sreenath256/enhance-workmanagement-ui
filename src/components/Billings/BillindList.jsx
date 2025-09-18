import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, message, Popconfirm, Radio, Tag, Dropdown, Menu, Alert, Switch } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MoreOutlined, EyeOutlined, CloseOutlined } from '@ant-design/icons';
import BillingForm from './BillingForm';
import baseURL from '../../api/baseURL';
import { useRecoilState } from 'recoil';
import { userDataAtom } from '../../recoil/atoms/userAtoms';
import { useNavigate } from 'react-router-dom';

const BillingList = () => {
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentBilling, setCurrentBilling] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filterType, setFilterType] = useState('all');
  const [expiringSoonRecords, setExpiringSoonRecords] = useState([]);
  const [showAlertBox, setShowAlertBox] = useState(true);


  const navigate = useNavigate();



  const [user] = useRecoilState(userDataAtom);

  const hasPermission = (permissionKey) => {
    if (user?.role === "roleAdmin") return true;
    return user?.permissions?.some(permission =>
      permission.allowedPermissions.includes(permissionKey)
    );
  };

  useEffect(() => {
    if (hasPermission('billing')) {
      fetchBillings(); 
    }else{
      navigate('/')
    }
  }, [pagination.current, pagination.pageSize, filterType]);

  const fetchBillings = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
      };

      if (filterType !== 'all') {
        params.type = filterType;
      }

      const response = await baseURL.get('/billings', { params });

      console.log('Billing records fetched:', response.data.expiringSoon);

      // Process the data to find expiring/expired records
      if (response.data && Array.isArray(response.data.expiringSoon)) {
        const now = new Date();
        const oneMonthLater = new Date();
        oneMonthLater.setMonth(now.getMonth() + 1);

        const criticalRecords = response.data.expiringSoon.filter(record => {
          if (!record.expiryDate || !record.isActive) return false;

          const expiryDate = new Date(record.expiryDate);
          const isExpired = expiryDate < now;
          const isExpiringSoon = expiryDate <= oneMonthLater && expiryDate >= now;

          return isExpired || isExpiringSoon;
        });

        setExpiringSoonRecords(criticalRecords);
        setBillings(response.data.data);
        setPagination({
          ...pagination,
          total: response.data.pagination?.total || 0,
        });
      } else {
        setBillings(response.data || []);
        setPagination({
          ...pagination,
          total: response.data?.length || 0,
        });
        setExpiringSoonRecords([]);
      }
    } catch (error) {
      message.error('Failed to fetch billing records');
      console.error('Fetch error:', error);
      setBillings([]);
      setExpiringSoonRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (newPagination) => {
    setPagination(newPagination);
  };

  const handleFilterChange = (e) => {
    setFilterType(e.target.value);
    setPagination(prev => ({
      ...prev,
      current: 1, // Reset to first page when changing filter
    }));
  };


  const handleCreate = () => {
    setCurrentBilling(null);
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setCurrentBilling(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await baseURL.delete(`/billings/${id}`);
      message.success('Billing record deleted successfully');
      fetchBillings();
    } catch (error) {
      message.error('Failed to delete billing record');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    // Optimistically update the UI first
    setBillings(prevBillings =>
      prevBillings.map(billing =>
        billing._id === id ? { ...billing, isActive: !currentStatus } : billing
      )
    );

    try {
      const response = await baseURL.put(`/billings/${id}`, { isActive: !currentStatus });

      // Verify the response contains the updated data
      if (response.data && response.data.isActive === !currentStatus) {
        message.success(`Billing record ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
        // Refresh data to ensure consistency
        fetchBillings();
      } else {
        // If response doesn't match expected, revert UI
        setBillings(prevBillings =>
          prevBillings.map(billing =>
            billing._id === id ? { ...billing, isActive: currentStatus } : billing
          )
        );
        message.error('Unexpected response from server');
      }
    } catch (error) {
      // Revert UI on error
      setBillings(prevBillings =>
        prevBillings.map(billing =>
          billing._id === id ? { ...billing, isActive: currentStatus } : billing
        )
      );
      message.error('Failed to update billing record status');
      console.error('Toggle error:', error);
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <a href={record.link} target="_blank" rel="noopener noreferrer">
          {text}
        </a>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        let color = type === 'domain' ? 'geekblue' : type === 'server' ? 'volcano' : type === 'website' ? 'green' : '';
        return (
          <Tag color={color} key={type}>
            {type.toUpperCase()}
          </Tag>
        );
      },
      filters: [
        { text: 'Domain', value: 'domain' },
        { text: 'Website', value: 'website' },
        { text: 'Server', value: 'server' },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `\u20B9${amount?.toFixed(2)}`,
    },
    {
      title: 'Created Date',
      dataIndex: 'createdDate',
      key: 'createdDate',
      render: (date) => {
        if (!date) return '-';
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
      },
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      key: 'expiryDate',

      render: (date, record) => {
        if (!date) return '-';

        const expiryDate = new Date(date);
        const today = new Date();
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

        let statusTag = null;
        if (daysDiff <= 0) {
          statusTag = <Tag color="red">EXPIRED</Tag>;
        } else if (daysDiff <= 7) {
          statusTag = <Tag color="orange">URGENT</Tag>;
        } else if (daysDiff <= 30) {
          statusTag = <Tag color="gold">SOON</Tag>;
        }

        // Format date as DD / MM / YYYY
        const day = String(expiryDate.getDate()).padStart(2, '0');
        const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
        const year = expiryDate.getFullYear();
        const formattedDate = `${day}/${month}/${year}`;

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {formattedDate}
            {statusTag}
          </div>
        );
      },
      onCell: (record) => {
        if (!record.expiryDate) return {};

        const expiryDate = new Date(record.expiryDate);
        const today = new Date();
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

        if (daysDiff <= 0) {
          return { style: { backgroundColor: '#fff1f0' } };
        } else if (daysDiff <= 7) {
          return { style: { backgroundColor: '#fff2e8' } };
        } else if (daysDiff <= 30) {
          return { style: { backgroundColor: '#fffbe6' } };
        }
        return {};
      },
    },
    {
      title: 'Details',
      key: 'view',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetails(record)}
        >
          View
        </Button>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => (
        <Switch
          checked={record.isActive}
          onChange={() => handleToggleActive(record._id, record.isActive)}
          loading={deleteLoading && currentBilling?._id === record._id}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                Edit
              </Menu.Item>
              <Menu.Item
                key="delete"
                icon={<DeleteOutlined />}
                danger
              >
                <Popconfirm
                  title="Are you sure you want to delete this record?"
                  onConfirm={() => handleDelete(record._id)}
                  okText="Yes"
                  cancelText="No"
                >
                  Delete
                </Popconfirm>
              </Menu.Item>
            </Menu>
          }
          trigger={['click']}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    }
  ];




  const handleViewDetails = (record) => {
    Modal.info({
      title: 'Billing Details',
      width: 600,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-semibold">Name:</p>
              <p>{record.name}</p>
            </div>
            <div>
              <p className="font-semibold">Type:</p>
              <p>
                <Tag color={
                  record.type === 'domain' ? 'geekblue' :
                    record.type === 'server' ? 'volcano' : 'green'
                }>
                  {record.type.toUpperCase()}
                </Tag>
              </p>
            </div>
            <div>
              <p className="font-semibold">Amount:</p>
              <p>₹{record.amount?.toFixed(2)}</p>
            </div>
            <div>
              <p className="font-semibold">Link:</p>
              <a href={record.link} target="_blank" rel="noopener noreferrer">
                {record.link || '-'}
              </a>
            </div>
            <div>
              <p className="font-semibold">Created Date:</p>
              <p>{record.createdDate ? new Date(record.createdDate).toLocaleDateString() : '-'}</p>
            </div>
            <div>
              <p className="font-semibold">Expiry Date:</p>
              <p>{record.expiryDate ? new Date(record.expiryDate).toLocaleDateString() : '-'}</p>
            </div>
          </div>
          {record.notes && (
            <div>
              <p className="font-semibold">Notes:</p>
              <p className="whitespace-pre-wrap">{record.notes}</p>
            </div>
          )}
        </div>
      ),
      onOk() { },
    });
  };



  const renderAlertBox = () => {
    if (!showAlertBox || expiringSoonRecords.length === 0) return null;

    const now = new Date();
    const sortedRecords = [...expiringSoonRecords].sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

    const expiredCount = sortedRecords.filter(record => {
      const daysDiff = Math.ceil((new Date(record.expiryDate) - now) / (1000 * 3600 * 24));
      return daysDiff <= 0;
    }).length;

    const expiringSoonCount = sortedRecords.length - expiredCount;

    return (
      <div className="mb-6 relative bg-white rounded-xl shadow-md border border-red-200 p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold text-red-600 flex items-center">
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              System Alert
            </h3>
            <p className="text-sm text-gray-700 mt-1">
              {expiredCount > 0 && `${expiredCount} expired item${expiredCount > 1 ? 's' : ''}`}
              {expiredCount > 0 && expiringSoonCount > 0 && ' and '}
              {expiringSoonCount > 0 && `${expiringSoonCount} expiring soon`}
            </p>
          </div>
          <Button
            type="text"
            icon={<CloseOutlined className="text-gray-500" />}
            onClick={() => setShowAlertBox(false)}
            className="hover:bg-gray-100"
          />
        </div>

        <div className="max-h-64 overflow-y-auto pr-1 custom-scrollbar space-y-3">
          {sortedRecords.map(record => {
            const expiryDate = new Date(record.expiryDate);
            const daysDiff = Math.ceil((expiryDate - now) / (1000 * 3600 * 24));
            const isExpired = daysDiff <= 0;
            const isCritical = isExpired || daysDiff <= 7;

            return (
              <div
                key={record._id}
                className={`flex items-center justify-between p-4 rounded-lg border ${isCritical ? 'border-red-300 bg-red-50' : 'border-yellow-300 bg-yellow-50'}`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-3 h-3 mt-1 rounded-full ${isExpired ? 'bg-red-500' : 'bg-red-500'}`} />
                  <div>
                    <div className="font-medium text-gray-900">{record.name}</div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Tag
                        color={record.type === 'domain' ? 'blue' : record.type === 'server' ? 'red' : 'green'}
                        className="text-xs"
                      >
                        {record.type.toUpperCase()}
                      </Tag>
                      <span className={`text-sm font-semibold ${isExpired ? 'text-red-600' : 'text-gray-800'}`}>
                        {isExpired
                          ? `Expired ${Math.abs(daysDiff)} day${Math.abs(daysDiff) !== 1 ? 's' : ''} ago`
                          : `${daysDiff} day${daysDiff !== 1 ? 's' : ''} remaining`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-600 text-right">
                  <div>Expires</div>
                  <div className="font-medium">{expiryDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };





  return (
    <div className="pb-16 p-5 w-full h-[calc(99vh)] pt-20 overflow-y-auto bg-gray-200">
      {renderAlertBox()}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Radio.Group
          onChange={handleFilterChange}
          value={filterType}
          buttonStyle="solid"
          className='hidden md:block'
        >
          <Radio.Button value="all">All</Radio.Button>
          <Radio.Button value="domain">Domains</Radio.Button>
          <Radio.Button value="website">Website</Radio.Button>
          <Radio.Button value="server">Servers</Radio.Button>
        </Radio.Group>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
        >
          Add Billing Record
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={billings || []} // Ensure dataSource is always an array
        rowKey="_id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100'],
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        }}
        onChange={handleTableChange}
        locale={{
          emptyText: 'No billing records found' // Custom empty state
        }}
      />

      <Modal
        title={currentBilling ? 'Edit Billing Record' : 'Create Billing Record'}
        visible={isModalVisible}
        footer={null}
        onCancel={() => setIsModalVisible(false)}
        destroyOnClose
      >
        <BillingForm
          initialValues={currentBilling}
          onSuccess={() => {
            setIsModalVisible(false);
            fetchBillings();
          }}
        />
      </Modal>
    </div>
  );
};

export default BillingList;