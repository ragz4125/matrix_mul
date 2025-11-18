/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller, useWatch } from 'react-hook-form';
import Button from '../../ui/button/Button';
import Input from '../../ui/FormControls/Input';
import RadioGroup from '../../ui/FormControls/RadioGroup';
import Select from '../../ui/FormControls/Select';
import Switch from '../../ui/FormControls/Switch';
import { AxiosClient } from '../../services/AxiosClient';
import { useUserSession } from '../../store/userSlice';
import TextArea from '../../ui/FormControls/TextArea';
import { FaRedo } from 'react-icons/fa';
import PopupNotification from '../../ui/Popup_Notification';
import Tooltip from '../../ui/Tooltip';
import tooltip from '../../assets/question.png';

let NotificationMessage = { type: '', message: '' };

interface FormData {
  firstName: string;
  lastName: string;
  room_name: string;
  BuildingName: string;
  use_Org_Address: boolean;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  timeZone: string;
  PrimaryCountryCode: string;
  SecondaryCountryCode: string;
  PrimaryCountryName: string;
  SecondaryCountryName: string;
  PrimaryCountry: Country | null;
  SecondaryCountry: Country | null;
  primaryPhone: number;
  primaryIsCellular: number;
  receiveSMS1: boolean;
  secondaryPhone: number;
  secondaryIsCellular: number;
  receiveSMS2: boolean;
  emailAddress: string;
  emergencyServicesPhone: string;
  lockBox: string;
  lockBoxNotes: string;
  Pass_Phrase: string;
  macAddress: string;
  gateWayId: string;
  crc: string;
  dob: string;
  age: number;
  height: string;
  weight: string;
  gender: string;
  nickNameMember: string;
  nickNameFamily: string;
  alexa_enable: boolean;
  loginAccess: number;
  userName: string;
  totpMode: string;
  // Shipping Address Fields
  separateShippingAddress: boolean;
  shippingFirstName: string;
  shippingLastName: string;
  shippingAddressLine1: string;
  shippingAddressLine2: string;
  shippingCity: string;
  shippingState: string;
  shippingZipCode: string;
  // Zemplee Kit Fields
  zempleeKit: boolean;
  addon_motionSensors: boolean;
  addon_motionSensors_count: number;
  addon_openClose: boolean;
  addon_openClose_count: number;
  addon_bedMat: boolean;
  addon_bedMat_count: number;
  addon_chairMat: boolean;
  addon_chairMat_count: number;
  addon_echoShow: boolean;
  addon_echoShow_count: number;
  addon_bpMonitor: boolean;
  addon_bpMonitor_count: number;
  // New Add-on Fields
  addon_toiletMat: boolean;
  addon_toiletMat_count: number;
  addon_doubleDoorSensor: boolean;
  addon_doubleDoorSensor_count: number;
  addon_bedMatSensor: boolean;
  addon_bedMatSensor_count: number;
  addon_thermostat: boolean;
  addon_thermostat_count: number;
  addon_weighScale: boolean;
  addon_weighScale_count: number;
  addon_pulseOximeter: boolean;
  addon_pulseOximeter_count: number;
}

interface Country {
  name: string;
  code: string;
  displayName: string;
}

const primaryIsCellular = [
  { value: 1, label: 'Yes' },
  { value: 0, label: 'No' },
];
const secondaryIsCellular = [
  { value: 1, label: 'Yes' },
  { value: 0, label: 'No' },
];

interface TimeZone {
  timeZoneId: string;
  timeZoneName: string;
}

const Gender = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
];

const heightOptions = [
  { label: "4'0", value: '4.0' },
  { label: "4'1", value: '4.1' },
  { label: "4'2", value: '4.2' },
  { label: "4'3", value: '4.3' },
  { label: "4'4", value: '4.4' },
  { label: "4'5", value: '4.5' },
  { label: "4'6", value: '4.6' },
  { label: "4'7", value: '4.7' },
  { label: "4'8", value: '4.8' },
  { label: "4'9", value: '4.9' },
  { label: "4'10", value: '4.10' },
  { label: "4'11", value: '4.11' },
  { label: "5'0", value: '5.0' },
  { label: "5'1", value: '5.1' },
  { label: "5'2", value: '5.2' },
  { label: "5'3", value: '5.3' },
  { label: "5'4", value: '5.4' },
  { label: "5'5", value: '5.5' },
  { label: "5'6", value: '5.6' },
  { label: "5'7", value: '5.7' },
  { label: "5'8", value: '5.8' },
  { label: "5'9", value: '5.9' },
  { label: "5'10", value: '5.10' },
  { label: "5'11", value: '5.11' },
  { label: "6'0", value: '6.0' },
  { label: "6'1", value: '6.1' },
  { label: "6'2", value: '6.2' },
  { label: "6'3", value: '6.3' },
  { label: "6'4", value: '6.4' },
  { label: "6'5", value: '6.5' },
  { label: "6'6", value: '6.6' },
  { label: "6'7", value: '6.7' },
  { label: "6'8", value: '6.8' },
  { label: "6'9", value: '6.9' },
  { label: "6'10", value: '6.10' },
  { label: "6'11", value: '6.11' },
  { label: "7'0", value: '7.0' },
];

const totpMode = [
  { label: 'SMS', value: 'sms' },
  { label: 'Email', value: 'email' },
];

const AddClient: React.FC = () => {
  const navigate = useNavigate();
  const { userDetails } = useUserSession();
  const {
    register,
    handleSubmit,
    watch,
    control,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      use_Org_Address: false,
      alexa_enable: false,
      gender: 'M',
      PrimaryCountry: { name: '', code: '', displayName: '' },
      SecondaryCountry: { name: '', code: '', displayName: '' },
      loginAccess: 0,
      totpMode: '',
      PrimaryCountryCode: '',
      SecondaryCountryCode: '',
      PrimaryCountryName: '',
      SecondaryCountryName: '',
      primaryIsCellular: 0,
      secondaryIsCellular: 0,
      receiveSMS1: false,
      receiveSMS2: false,
      separateShippingAddress: false,
      zempleeKit: false,
      addon_motionSensors: false,
      addon_openClose: false,
      addon_bedMat: false,
      addon_chairMat: false,
      addon_echoShow: false,
      addon_bpMonitor: false,
      // New Add-on Defaults
      addon_toiletMat: false,
      addon_doubleDoorSensor: false,
      addon_bedMatSensor: false,
      addon_thermostat: false,
      addon_weighScale: false,
      addon_pulseOximeter: false,
    },
  });
  const [timeZones, setTimeZones] = useState<TimeZone[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [states, setStates] = useState([]);
  const [PrimaryCountriesList, setPrimaryCountriesList] = useState<Country[]>(
    []
  );
  const [SecondaryCountriesList, setSecondaryCountriesList] = useState<
    Country[]
  >([]);
  const [selectedPrimaryCountry, setSelectedPrimaryCountry] =
    useState<Country | null>(null);
  const [selectedSecondaryCountry, setSelectedSecondaryCountry] =
    useState<Country | null>(null);
  const [passPhrase, setPassPhrase] = useState('');
  const [age, setAge] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const primaryCellularValue = watch('primaryIsCellular');
  const secondaryCellularValue = watch('secondaryIsCellular');
  const dob = watch('dob');
  const isChecked = watch('use_Org_Address');
  const loginAccessValue = useWatch({ control, name: 'loginAccess' });
  const [totpEnabledState, setTotpEnabledState] = useState<number | null>(null);

  const hccId = Number(userDetails?.selectedHccId ?? userDetails?.hccId);

  useEffect(() => {
    if (hccId) {
      const fetchTotpStatus = async () => {
        try {
          const response = await AxiosClient.get('/admin/TotpStatus', {
            params: {
              hccId: hccId,
            },
          });

          console.log('Raw TOTP response:', response.data);
          setTotpEnabledState(response.data);
        } catch (error) {
          console.error('Error fetching TOTP:', error);
        }
      };
      fetchTotpStatus();
    }
  }, [hccId]);

  useEffect(() => {
    console.log('totp status :', totpEnabledState);
  }, [totpEnabledState]);

  useEffect(() => {
    if (primaryCellularValue !== 1 || secondaryCellularValue !== 1) {
      setValue('receiveSMS1', false);
      setValue('receiveSMS2', false);
    }
  }, [primaryCellularValue, secondaryCellularValue, setValue]);

  const generatePassPhrase = () => {
    const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let randomString = '';
    for (let i = 0; i < 6; i++) {
      randomString += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }
    return randomString;
  };

  const handleReload = () => {
    const newPass = generatePassPhrase();
    setPassPhrase(newPass);
    setValue('Pass_Phrase', newPass);
  };

  useEffect(() => {
    const initialPass = generatePassPhrase();
    setPassPhrase(initialPass);
    setValue('Pass_Phrase', initialPass);
  }, [setValue]);

  const getTimeZones = async () => {
    try {
      const timeZonesResponse = await AxiosClient.get('/admin/time-zones');
      setTimeZones(timeZonesResponse.data);
    } catch (error) {
      setApiError('Failed to fetch time zones' + error);
    }
  };

  const getStates = async () => {
    try {
      const statesResponse = await AxiosClient.get('/admin/states');
      setStates(statesResponse.data);
    } catch (error) {
      setApiError('Failed to fetch states' + error);
    }
  };

  const fetchPrimaryCountryCodes = async () => {
    try {
      const response = await AxiosClient.get('/admin/country-codes');

      if (Array.isArray(response.data)) {
        const formattedPrimaryCountries = response.data.map((country) => ({
          ...country,
          displayName: `${country.name} (+${country.code})`,
        }));

        setPrimaryCountriesList(formattedPrimaryCountries);
      } else {
        console.error('Invalid response format:', response.data);
        setPrimaryCountriesList([]);
      }
    } catch (error) {
      console.error('Error fetching country codes:', error);
      setPrimaryCountriesList([]);
    }
  };

  const fetchSecondaryCountryCodes = async () => {
    try {
      const response = await AxiosClient.get('/admin/country-codes');

      if (Array.isArray(response.data)) {
        const formattedSecondaryCountries = response.data.map((country) => ({
          ...country,
          displayName: `${country.name} (+${country.code})`,
        }));

        setSecondaryCountriesList(formattedSecondaryCountries);
      } else {
        console.error('Invalid response format:', response.data);
        setSecondaryCountriesList([]);
      }
    } catch (error) {
      console.error('Error fetching country codes:', error);
      setSecondaryCountriesList([]);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handlePrimaryCountryChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const [name, code] = event.target.value.split('|');

    if (!name && !code) {
      setSelectedPrimaryCountry(null);
      setValue('PrimaryCountry', null);
      setValue('PrimaryCountryCode', '');
      setValue('PrimaryCountryName', '');
      return;
    }

    const selectedPrimaryOption = PrimaryCountriesList.find(
      (country) => country.name === name && country.code === code
    );

    if (selectedPrimaryOption) {
      setSelectedPrimaryCountry(selectedPrimaryOption);
      setValue('PrimaryCountry', selectedPrimaryOption);
      setValue('PrimaryCountryCode', selectedPrimaryOption.code);
      setValue('PrimaryCountryName', selectedPrimaryOption.name);
      console.log('Selected Country:', selectedPrimaryOption);
    }
  };

  const handleSecondaryCountryChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const [name, code] = event.target.value.split('|');

    if (!name && !code) {
      setSelectedSecondaryCountry(null);
      setValue('SecondaryCountry', null);
      setValue('SecondaryCountryCode', '');
      setValue('SecondaryCountryName', '');
      return;
    }

    const selectedSecondaryOption = SecondaryCountriesList.find(
      (country) => country.name === name && country.code === code
    );

    if (selectedSecondaryOption) {
      setSelectedSecondaryCountry(selectedSecondaryOption);
      setValue('SecondaryCountry', selectedSecondaryOption);
      setValue('SecondaryCountryCode', selectedSecondaryOption.code);
      setValue('SecondaryCountryName', selectedSecondaryOption.name);
    }
  };

  const onSubmit = async (data: FormData) => {
    console.log('Form Data:', data);

    if (
      data.receiveSMS2 &&
      (!data.secondaryPhone || String(data.secondaryPhone).trim().length < 10)
    ) {
      NotificationMessage = {
        type: 'error',
        message:
          'Secondary phone number must be provided if the checkbox is selected.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    if (data.receiveSMS1 && data.receiveSMS2) {
      NotificationMessage = {
        type: 'error',
        message:
          'Please select only one phone number to receive SMS notifications.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    if (data.totpMode === 'sms' && !data.receiveSMS1 && !data.receiveSMS2) {
      NotificationMessage = {
        type: 'error',
        message:
          'To receive SMS alerts or security codes, mark at least one number as Cellular.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    if (data.secondaryPhone && !data.SecondaryCountryCode) {
      NotificationMessage = {
        type: 'error',
        message:
          'Please select a valid country for the secondary phone number.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    if (!data.secondaryPhone && data.SecondaryCountryCode) {
      NotificationMessage = {
        type: 'error',
        message: 'Secondary phone number Required if you select Country Code.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    if (data.secondaryPhone == data.primaryPhone) {
      NotificationMessage = {
        type: 'error',
        message: 'Primary and secondary phone numbers must be different.',
      };
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
      return;
    }

    // Validate existing addon quantities
    const addonValidations = [
      { field: 'addon_motionSensors', count: 'addon_motionSensors_count', name: 'Motion Sensors' },
      { field: 'addon_openClose', count: 'addon_openClose_count', name: 'Open/Close Sensors' },
      { field: 'addon_bedMat', count: 'addon_bedMat_count', name: 'Bed Occupancy Mat' },
      { field: 'addon_chairMat', count: 'addon_chairMat_count', name: 'Chair Occupancy Mat' },
      { field: 'addon_echoShow', count: 'addon_echoShow_count', name: 'Alexa Echo Show' },
      { field: 'addon_bpMonitor', count: 'addon_bpMonitor_count', name: 'Blood Pressure Monitor' },
      // New Add-on Validations
      { field: 'addon_toiletMat', count: 'addon_toiletMat_count', name: 'Toilet Occupancy Mat' },
      { field: 'addon_doubleDoorSensor', count: 'addon_doubleDoorSensor_count', name: 'Double Door Sensor' },
      { field: 'addon_bedMatSensor', count: 'addon_bedMatSensor_count', name: 'Bed Mat Sensor' },
      { field: 'addon_thermostat', count: 'addon_thermostat_count', name: 'Thermostat' },
      { field: 'addon_weighScale', count: 'addon_weighScale_count', name: 'Weigh Scale' },
      { field: 'addon_pulseOximeter', count: 'addon_pulseOximeter_count', name: 'Pulse Oximeter' },
    ];

    for (const addon of addonValidations) {
      if (data[addon.field as keyof FormData] && (!data[addon.count as keyof FormData] || (data[addon.count as keyof FormData] as number) < 1)) {
        NotificationMessage = {
          type: 'error',
          message: `Please enter a valid quantity for ${addon.name}.`,
        };
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 5000);
        return;
      }
    }

    const rawSecondaryPhone = String(data.secondaryPhone).replace(/\D/g, '');
    const rawPrimaryPhone = String(data.primaryPhone).replace(/\D/g, '');

    const payload = {
      ...data,
      hccId,
      secondaryPhone: rawSecondaryPhone,
      primaryPhone: rawPrimaryPhone,
    };
    console.log('Payload:', payload);

    try {
      const response = await AxiosClient.post(
        '/members/member-data/addNewClient',
        payload
      );

      if (response.status === 201) {
        NotificationMessage = {
          type: 'success',
          message: 'Member added successfully!',
        };
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          navigate(-1);
        }, 1000);
      }

      return response.data;
    } catch (error: any) {
      console.error('Failed to add organization details:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.emailAddress ||
        error.response?.data?.hccId ||
        error.response?.data?.userName ||
        'Error saving contact.';

      NotificationMessage = { type: 'error', message: errorMessage };
      setShowNotification(true);
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);
    }
  };

  const fetchOrganizationAddress = async (hccId: number) => {
    try {
      console.log('Fetching address for hccId:', hccId);

      const response = await AxiosClient.get(
        '/members/member-data/getOrgAddress',
        {
          params: { hccId },
        }
      );

      if (response.status === 200) {
        const data = response.data;
        console.log('Fetched Address:', data);

        setValue('addressLine1', data.address1 || '');
        setValue('addressLine2', data.address2 || '');
        setValue('city', data.city || '');
        setValue('state', data.state || '');
        setValue('zipCode', data.zipCode || '');
        setValue('timeZone', data.timeZone || '');
      } else {
        console.error('Error fetching address:', response.data.message);
      }
    } catch (error) {
      console.error('API Error fetching organization address:', error);
    }
  };

  const handleSwitchChange = async (checked: boolean) => {
    console.log('Switch Toggled:', checked);
    setValue('use_Org_Address', checked);

    if (checked) {
      await fetchOrganizationAddress(hccId);
    } else {
      setValue('addressLine1', '');
      setValue('addressLine2', '');
      setValue('city', '');
      setValue('state', '');
      setValue('zipCode', '');
      setValue('timeZone', '');
    }
  };

  useEffect(() => {
    console.log('Updated isChecked State:', isChecked);
  }, [isChecked]);

  const handle_alexa_Change = (checked: boolean) => {
    console.log('Switch Toggled:', checked);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        getStates(),
        getTimeZones(),
        fetchPrimaryCountryCodes(),
        fetchSecondaryCountryCodes(),
      ]);
      setLoading(false);
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();

      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }

      setAge(calculatedAge);
      setValue('age', calculatedAge);
    }
  }, [dob, setValue]);

  const formatUSPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  return (
    <div className='flex justify-center items-center w-full h-screen overflow-auto'>
      <div className='w-full h-full overflow-y-auto p-4 shadow-lg'>
        <form
          className='w-full bg-white p-8 rounded-lg shadow-xl border'
          onSubmit={handleSubmit(onSubmit)}
        >
          <h2 className='text-xl font-semibold mb-4'>Add Member</h2>

          <div className='w-full h-full overflow-y-auto p-4'>
          <div className="rounded-md">
  <h2 className="text-lg font-semibold text-pink-700 mb-1">Name and Address</h2>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-4">
    {/* Main Name Fields */}
    <div className="w-full">
      <Input
        label="First Name"
        name="firstName"
        register={register}
        validationRules={{ required: true }}
        placeholder="Enter First Name"
        error={errors.firstName}
      />
    </div>
    <div className="w-full">
      <Input
        label="Last Name"
        name="lastName"
        register={register}
        validationRules={{ required: true }}
        placeholder="Enter Last Name"
        error={errors.lastName}
      />
    </div>

    {/* Unit and Building Name */}
    <div className="w-full">
      <Input
        label="Unit Name"
        name="room_name"
        register={register}
        placeholder=""
        error={errors.room_name}
      />
    </div>
    <div className="w-full">
      <Input
        label="Building Name"
        name="BuildingName"
        register={register}
        placeholder=""
        error={errors.BuildingName}
      />
    </div>

    {/* Use Organization Address Switch */}
    <div className="w-full flex justify-center items-center mt-2 mb-4 pr-10">
      <Switch
        label="Use Organization Address"
        name="use_Org_Address"
        control={control}
        onChange={handleSwitchChange}
      />
    </div>
    <div className="w-full"></div>

    {/* Main Address Fields */}
    <div className="w-full">
      <Input
        label="Address 1"
        name="addressLine1"
        register={register}
        validationRules={{
          required: true,
          maxLength: { value: 45, message: 'Max 45 characters' },
        }}
        placeholder=""
        error={errors.addressLine1}
      />
    </div>
    <div className="w-full">
      <Input
        label="Address 2"
        name="addressLine2"
        register={register}
        validationRules={{
          maxLength: { value: 45, message: 'Max 45 characters' },
        }}
        placeholder=""
        error={errors.addressLine2}
      />
    </div>
    <div className="w-full">
      <Input
        label="City"
        name="city"
        register={register}
        validationRules={{
          required: true,
          maxLength: { value: 45, message: 'Max 45 characters' },
        }}
        placeholder=""
        error={errors.city}
      />
    </div>
    <div className="w-full">
      <Select
        label="State"
        name="state"
        options={states}
        valueKey="code"
        labelKey="name"
        register={register}
        validationRules={{
          required: true,
          validate: (value: any) =>
            value !== '' && value !== undefined
              ? true
              : 'Please select a valid state',
        }}
        error={errors.state}
      />
    </div>
    <div className="w-full">
      <Input
        label="Zip Code"
        name="zipCode"
        register={register}
        validationRules={{
          required: true,
          pattern: {
            value: /^\d{5}(-\d{4})?$|^\d{6}$/,
            message: 'Enter a valid Zip Code (5 or 9-digit for US)',
          },
        }}
        placeholder=""
        error={errors.zipCode}
        onChange={(e) => {
          let formattedZip = e.target.value.replace(/[^0-9-]/g, '');
          if (/^\d{6}$/.test(formattedZip)) {
            setValue('zipCode', formattedZip);
          } else if (/^\d{5}(-\d{4})?$/.test(formattedZip)) {
            setValue('zipCode', formattedZip);
          } else {
            setValue('zipCode', formattedZip.slice(0, 9));
          }
        }}
      />
    </div>
    <div className="w-full">
      <Select
        label="Time Zone"
        name="timeZone"
        options={timeZones}
        valueKey="timeZoneId"
        labelKey="timeZoneName"
        register={register}
        validationRules={{
          required: true,
          validate: (value: any) =>
            value !== '' && value !== undefined
              ? true
              : 'Please select a valid TimeZone',
        }}
        error={errors.timeZone}
      />
    </div>

    <div className="col-span-1 md:col-span-2 w-full mt-4 mb-2">
      <div className="flex items-center">
        <input
          type="checkbox"
          id="separateShippingAddress"
          {...register('separateShippingAddress')}
          className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label
          htmlFor="separateShippingAddress"
          className="text-sm font-medium text-gray-700"
        >
          Check only if you want to provide a separate shipping address
        </label>
      </div>
    </div>

    {/* Shipping Address Section */}
    {watch('separateShippingAddress') && (
      <>
        <div className="col-span-1 md:col-span-2 w-full -ml-4">
          <h2 className="text-lg font-semibold text-pink-700 mb-1">Shipping Address</h2>
        </div>

        <div className="w-full">
          <Input
            label="First Name"
            name="shippingFirstName"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'First name is required' : false
            }}
            placeholder="Enter First Name"
            error={errors.shippingFirstName}
          />
        </div>
        <div className="w-full">
          <Input
            label="Last Name"
            name="shippingLastName"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'Last name is required' : false
            }}
            placeholder="Enter Last Name"
            error={errors.shippingLastName}
          />
        </div>

        <div className="w-full">
          <Input
            label="Address 1"
            name="shippingAddressLine1"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'Address is required' : false,
              maxLength: { value: 45, message: 'Max 45 characters' }
            }}
            placeholder=""
            error={errors.shippingAddressLine1}
          />
        </div>
        <div className="w-full">
          <Input
            label="Address 2"
            name="shippingAddressLine2"
            register={register}
            validationRules={{
              maxLength: { value: 45, message: 'Max 45 characters' }
            }}
            placeholder=""
            error={errors.shippingAddressLine2}
          />
        </div>
        <div className="w-full">
          <Input
            label="City"
            name="shippingCity"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'City is required' : false,
              maxLength: { value: 45, message: 'Max 45 characters' }
            }}
            placeholder=""
            error={errors.shippingCity}
          />
        </div>
        <div className="w-full">
          <Select
            label="State"
            name="shippingState"
            options={states}
            valueKey="code"
            labelKey="name"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'State is required' : false
            }}
            error={errors.shippingState}
          />
        </div>
        <div className="w-full">
          <Input
            label="Zip Code"
            name="shippingZipCode"
            register={register}
            validationRules={{
              required: watch('separateShippingAddress') ? 'Zip code is required' : false,
              pattern: {
                value: /^\d{5}(-\d{4})?$|^\d{6}$/,
                message: 'Enter a valid Zip Code (5 or 9-digit for US)',
              },
            }}
            placeholder=""
            error={errors.shippingZipCode}
          />
        </div>
        <div className="w-full"></div>
      </>
    )}
  </div>
</div>

            <div className='rounded-md'>
              <h2 className='text-lg font-semibold text-pink-700'>Contact</h2>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 p-4'>
                <div className='w-full'>
                  <div className='w-full'>
                    <div className='grid grid-cols-12 gap-4 items-end'>
                      <div className='col-span-12 sm:col-span-2'>
                        <label className='block text-gray-700 font-medium mb-1 sm:mb-0'>
                          Primary Phone
                        </label>
                      </div>

                      <div className='col-span-12 sm:col-span-10'>
                        <div className='grid grid-cols-12 gap-4'>
                          <div className='col-span-12 sm:col-span-6 relative z-10 ml-1'>
                            <Select
                              name='PrimaryCountry'
                              options={PrimaryCountriesList.map((c) => ({
                                ...c,
                                uniqueKey: `${c.name}|${c.code}`,
                              }))}
                              valueKey='uniqueKey'
                              labelKey='displayName'
                              value={
                                selectedPrimaryCountry
                                  ? `${selectedPrimaryCountry.name}|${selectedPrimaryCountry.code}`
                                  : ''
                              }
                              onChange={handlePrimaryCountryChange}
                              register={register}
                              validationRules={{
                                required: true,
                                validate: (value: any) =>
                                  value !== '' && value !== undefined
                                    ? true
                                    : '',
                              }}
                              error={errors.PrimaryCountry}
                              className={`border rounded-md px-3 py-2 w-full ${
                                errors.PrimaryCountry
                                  ? 'border-red-500'
                                  : 'border-gray-300'
                              }`}
                            />
                          </div>

                          <div className='col-span-12 sm:col-span-6 -ml-[78px]'>
                            <Input
                              name='primaryPhone'
                              register={register}
                              validationRules={{
                                required: true,
                                pattern: {
                                  value:
                                    /^(?:\+?[1-9]\d{0,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}$/,
                                  message:
                                    'Enter a valid 10-digit phone number',
                                },
                                validate: (value: any) => {
                                  const digitsOnly = value.replace(/\D/g, '');
                                  return (
                                    digitsOnly.length === 10 ||
                                    'Phone number must have exactly 10 digits'
                                  );
                                },
                                onChange: (e) => {
                                  const raw = e.target.value.replace(/\D/g, '');
                                  const formatted = formatUSPhone(raw);
                                  e.target.value = formatted;
                                },
                              }}
                              error={errors.primaryPhone}
                              className='border rounded-md px-3 py-2 w-full'
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {primaryCellularValue === 1 && (
                    <div className='grid grid-cols-12 gap-4'>
                      <div className='col-span-12 sm:col-span-3'></div>
                      <div className='col-span-12 sm:col-span-9'>
                        <div className='ml-4 mt-2'>
                          <input
                            type='checkbox'
                            name='receiveSMS1'
                            id='confirmPrimaryPhone'
                            {...register('receiveSMS1')}
                            className="mr-2 h-3 w-3 rounded-sm border-2 transition-all appearance-none relative
                                                            border-gray-400 checked:bg-blue-600 checked:border-blue-600
                                                            before:content-[''] before:absolute before:inset-0 before:flex before:items-center before:justify-center
                                                            checked:before:content-['✓'] checked:before:text-white checked:before:text-[10px] checked:before:font-bold"
                            checked={!!watch('receiveSMS1')}
                            onChange={(e) => {
                              setValue('receiveSMS1', e.target.checked);
                              trigger('receiveSMS1');
                            }}
                          />
                          <label
                            htmlFor='confirmPrimaryPhone'
                            className='text-sm font-medium text-gray-700'
                          >
                            Receive alert notifications and TOTP codes on this
                            phone.
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className='w-full'>
                  <Controller
                    name='primaryIsCellular'
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        id='primaryIsCellular'
                        name='primaryIsCellular'
                        label='Cellular'
                        options={primaryIsCellular}
                        selectedValue={field.value ?? 0}
                        onChange={field.onChange}
                        className='gap-4'
                        error={errors.primaryIsCellular}
                      />
                    )}
                  />
                </div>
                <div className='w-full'>
                  <div className='w-full'>
                    <div className='grid grid-cols-12 gap-4 items-end'>
                      <div className='col-span-12 sm:col-span-2'>
                        <label className='block text-gray-700 font-medium mb-1 sm:mb-0'>
                          Secondary Phone
                        </label>
                      </div>

                      <div className='col-span-12 sm:col-span-10 ml-1'>
                        <div className='grid grid-cols-12 gap-4'>
                          <div className='col-span-12 sm:col-span-6 relative z-10'>
                            <Select
                              name='SecondaryCountry'
                              options={SecondaryCountriesList.map((c) => ({
                                ...c,
                                uniqueKey: `${c.name}|${c.code}`,
                              }))}
                              valueKey='uniqueKey'
                              labelKey='displayName'
                              value={
                                selectedSecondaryCountry
                                  ? `${selectedSecondaryCountry.name}|${selectedSecondaryCountry.code}`
                                  : ''
                              }
                              onChange={handleSecondaryCountryChange}
                              register={register}
                              error={errors.SecondaryCountry}
                              className='border rounded-md px-3 py-2 w-full'
                            />
                          </div>

                          <div className='col-span-12 sm:col-span-6 -ml-[80px]'>
                            <Input
                              name='secondaryPhone'
                              register={register}
                              validationRules={{
                                pattern: {
                                  value:
                                    /^(?:\+?[1-9]\d{0,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}$/,
                                  message:
                                    'Enter a valid 10-digit phone number',
                                },
                                validate: (value: any) => {
                                  if (!value) return true;
                                  const digitsOnly = value.replace(/\D/g, '');
                                  return (
                                    digitsOnly.length === 10 ||
                                    'Phone number must have exactly 10 digits'
                                  );
                                },
                                onChange: (e: any) => {
                                  const raw = e.target.value.replace(/\D/g, '');
                                  const formatted = formatUSPhone(raw);
                                  e.target.value = formatted;
                                },
                              }}
                              error={errors.secondaryPhone}
                              className='border rounded-md px-3 py-2 w-full'
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {secondaryCellularValue === 1 && (
                    <div className='grid grid-cols-12 gap-4'>
                      <div className='col-span-12 sm:col-span-3'></div>
                      <div className='col-span-12 sm:col-span-9'>
                        <div className='ml-4 mt-2'>
                          <input
                            type='checkbox'
                            name='receiveSMS2'
                            id='confirmSecondaryPhone'
                            {...register('receiveSMS2')}
                            className="mr-2 h-3 w-3 rounded-sm border-2 transition-all appearance-none relative
                                                    border-gray-400 checked:bg-blue-600 checked:border-blue-600
                                                    before:content-[''] before:absolute before:inset-0 before:flex before:items-center before:justify-center
                                                    checked:before:content-['✓'] checked:before:text-white checked:before:text-[10px] checked:before:font-bold"
                            checked={!!watch('receiveSMS2')}
                            onChange={(e) => {
                              setValue('receiveSMS2', e.target.checked);
                              trigger('receiveSMS2');
                            }}
                          />
                          <label
                            htmlFor='confirmSecondaryPhone'
                            className='text-sm font-medium text-gray-700'
                          >
                            Receive alert notifications and TOTP codes on this
                            phone.
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className='w-full'>
                  <Controller
                    name='secondaryIsCellular'
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        id='secondaryIsCellular'
                        name='secondaryIsCellular'
                        label='Cellular'
                        options={secondaryIsCellular}
                        selectedValue={field.value ?? 0}
                        onChange={field.onChange}
                        className='gap-4'
                        error={errors.secondaryIsCellular}
                      />
                    )}
                  />
                </div>

                <div className='w-full'>
                  <Input
                    label='Email'
                    name='emailAddress'
                    register={register}
                    validationRules={{
                      pattern: {
                        value:
                          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: 'Enter a valid email',
                      },
                    }}
                    placeholder='Enter Email'
                    error={errors.emailAddress}
                  />
                </div>
                <div className='w-full'></div>

                <div className='w-full flex'>
                  <TextArea
                    label='Emergency Services Number'
                    name='emergencyServicesPhone'
                    placeholder='e.g: 911 fire, police, or EMS dispatch'
                    rows={3}
                    register={register}
                    error={errors.emergencyServicesPhone}
                    className='w-2/3 justify-end border rounded px-3 py-2 ml-6'
                  />
                  <Tooltip
                    message={
                      'Enter the direct phone number for local emergency services (e.g: non-911 fire, police, or EMS dispatch).\nDo not enter a family or personal emergency contact.'
                    }
                  >
                    <img
                      src={tooltip}
                      alt='info'
                      className='w-4 h-4 ml-2 mt-1 inline-block'
                    />
                  </Tooltip>
                </div>
              </div>
            </div>

            <div className='rounded-md'>
              <h2 className='text-lg text-pink-700 font-semibold  flex items-center gap-3'>
                Login Access
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 p-4'>
                <div className='w-full'>
                  <Controller
                    name='loginAccess'
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        id='LoginAccess'
                        name='loginAccess'
                        label='Login Access'
                        options={[
                          { label: 'Yes', value: 1 },
                          { label: 'No', value: 0 },
                        ]}
                        selectedValue={field.value ?? 0}
                        onChange={field.onChange}
                        className='gap-4'
                        error={errors.loginAccess}
                      />
                    )}
                  />
                </div>
                <div className='w-full'></div>

                <div className='w-full'>
                  <Input
                    label='User name'
                    name='userName'
                    register={register}
                    validationRules={{
                      required: loginAccessValue === 1 ? true : false,
                      minLength:
                        loginAccessValue === 1
                          ? {
                              value: 6,
                              message:
                                'Username must be between 6 and 14 characters.',
                            }
                          : undefined,
                    }}
                    placeholder='Enter User name'
                    error={errors.userName}
                    disabled={loginAccessValue === 0}
                  />
                </div>
                <div className='w-full'></div>

                <div className='w-full'></div>

                {totpEnabledState == 1 && (
                  <div className='w-full'>
                    <div className='flex flex-col items-center w-full'>
                      <div className='flex items-center space-x-4 w-full'>
                        <label
                          htmlFor='totpMode'
                          className='w-3/12 font-medium text-gray-700'
                        >
                          2FA Mode
                        </label>
                        <select
                          id='totpMode'
                          {...register('totpMode')}
                          disabled={loginAccessValue === 0}
                          className='w-6/12 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400'
                        >
                          <option value=''>None</option>
                          <option value='sms'>SMS</option>
                          <option value='email'>Email</option>
                        </select>
                        {errors.totpMode && (
                          <p className='text-red-500 text-sm'>
                            {errors.totpMode.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className='p-2 rounded-md'>
              <h2 className='text-lg font-semibold text-pink-700'>Lockbox</h2>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 p-4'>
                <div className='w-full'>
                  <Input
                    label='Code'
                    name='lockBox'
                    register={register}
                    placeholder='Enter Code'
                    error={errors.lockBox}
                  />
                </div>
                <div className='w-full'>
                  <div className='grid grid-cols-12 gap-4 items-start'>
                    <div className='col-span-12 sm:col-span-2'>
                      <label className='block text-gray-700 font-medium mt-2'>
                        Notes
                      </label>
                    </div>
                    <div className='col-span-12 sm:col-span-10 -ml-[125px]'>
                      <TextArea
                        name='lockBoxNotes'
                        placeholder=''
                        rows={3}
                        register={register}
                        error={errors.lockBoxNotes}
                      />
                    </div>
                  </div>
                </div>
                <div className='w-full flex items-center space-x-4'>
                  <label className='w-3/12 font-medium text-gray-700'>
                    Pass Phrase
                  </label>
                  <input
                    {...register('Pass_Phrase', {
                      required: 'Pass Phrase is required',
                    })}
                    placeholder='Enter Pass Phrase'
                    value={passPhrase}
                    readOnly
                    disabled
                    className='w-6/12 border border-gray-300 rounded px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400'
                  />

                  <button
                    type='button'
                    onClick={handleReload}
                    className='p-2 rounded-md transition hover:bg-gray-100'
                  >
                    <FaRedo className='text-gray-600 text-lg' />
                  </button>
                </div>
              </div>
            </div>
            <div className='p-2 rounded-md'>
              <h2 className='text-lg font-semibold text-pink-700'>
                Personal Information
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 p-4'>
                <div className='w-full'>
                  <Input
                    label='DOB'
                    name='dob'
                    type='date'
                    register={register}
                    validationRules={{
                      required: true,
                      validate: (value: any) => {
                        if (!value) return 'Date of Birth is required';
                        const selectedDate = new Date(value);
                        const today = new Date();
                        if (selectedDate > today) {
                          return 'Date of Birth cannot be in the future';
                        }
                        return true;
                      },
                    }}
                    error={errors.dob}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className='w-full'>
                  <Input
                    label='Age'
                    name='age'
                    register={register}
                    error={errors.age}
                    value={age}
                    disabled
                  />
                </div>
                <div className='w-full'>
                  <Select
                    label='Height (ft)'
                    name='height'
                    options={heightOptions}
                    valueKey='value'
                    labelKey='label'
                    register={register}
                    error={errors.height}
                  />
                </div>
                <div className='w-full'>
                  <Input
                    label='Weight (lbs)'
                    name='weight'
                    type='text'
                    register={register}
                    validationRules={{
                      required: true,
                      pattern: {
                        value: /^(?:\d{1,3}(?:\.\d{1,2})?)$/,
                        message: 'Enter a valid weight (e.g., 150 or 150.5)',
                      },
                      validate: (value: any) => {
                        const num = parseFloat(value);
                        if (isNaN(num)) return 'Enter a valid number';
                        if (num < 1) return 'Weight must be at least 1 lb';
                        if (num > 1000)
                          return 'Weight must be less than 1000 lbs';
                        return true;
                      },
                    }}
                    error={errors.weight}
                  />
                </div>
                <div className='w-full'>
                  <Controller
                    name='gender'
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        id='Gender'
                        name='gender'
                        label='Gender'
                        options={Gender}
                        selectedValue={field.value ?? 'M'}
                        onChange={field.onChange}
                        className='gap-4'
                        error={errors.gender}
                      />
                    )}
                  />
                </div>
                <div className='w-full'></div>
                <div className='w-full'>
                  <Input
                    label='Reference Name for Users'
                    name='nickNameMember'
                    type='text'
                    register={register}
                  />
                </div>
                <div className='w-full'>
                  <Input
                    label='Reference Name for Family'
                    name='nickNameFamily'
                    type='text'
                    register={register}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md mt-4">
  <h2 className="text-lg font-semibold text-pink-700">Zemplee Kit Configuration</h2>

  <div className="p-4">

    {/* Main Kit Option */}
    <div className="flex items-start mb-4">
      <input
        type="checkbox"
        id="zempleeKit"
        {...register("zempleeKit")}
        className="mr-2 h-4 w-4"
      />
      <div>
        <label htmlFor="zempleeKit" className="font-medium text-gray-800">
          Zemplee Activity Monitoring Kit
        </label>
        <p className="text-xs text-gray-600 w-[330px]">
          Includes 1 Communication hub, 4 motion sensors,
          3 open/close sensors, 1 bed occupancy mat, and 1 chair occupancy mat
        </p>
      </div>
    </div>

    {/* Add-ons Group */}
    <h3 className="text-sm font-semibold text-gray-700 mt-4">Add-ons</h3>

    <div className="grid grid-cols-1 gap-3 mt-2 text-gray-800">

      {/* Motion Sensors */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_motionSensors")}
          className="h-4 w-4"
        />
        <span className="w-40">Motion Sensors</span>

        {watch("addon_motionSensors") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_motionSensors_count", {
                required: watch("addon_motionSensors") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_motionSensors_count && (
              <span className="text-red-500 text-xs">{errors.addon_motionSensors_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Open/Close Sensors */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_openClose")}
          className="h-4 w-4"
        />
        <span className="w-40">Open/Close Sensors</span>

        {watch("addon_openClose") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_openClose_count", {
                required: watch("addon_openClose") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_openClose_count && (
              <span className="text-red-500 text-xs">{errors.addon_openClose_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Bed Occupancy Mat */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_bedMat")}
          className="h-4 w-4"
        />
        <span className="w-40">Bed Occupancy Mat</span>

        {watch("addon_bedMat") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_bedMat_count", {
                required: watch("addon_bedMat") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_bedMat_count && (
              <span className="text-red-500 text-xs">{errors.addon_bedMat_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Chair Occupancy Mat */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_chairMat")}
          className="h-4 w-4"
        />
        <span className="w-40">Chair Occupancy Mat</span>

        {watch("addon_chairMat") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_chairMat_count", {
                required: watch("addon_chairMat") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_chairMat_count && (
              <span className="text-red-500 text-xs">{errors.addon_chairMat_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Alexa Echo Show */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_echoShow")}
          className="h-4 w-4"
        />
        <span className="w-40">Alexa Echo Show</span>

        {watch("addon_echoShow") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_echoShow_count", {
                required: watch("addon_echoShow") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_echoShow_count && (
              <span className="text-red-500 text-xs">{errors.addon_echoShow_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Blood Pressure Monitor */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_bpMonitor")}
          className="h-4 w-4"
        />
        <span className="w-40">Blood Pressure Monitor</span>

        {watch("addon_bpMonitor") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_bpMonitor_count", {
                required: watch("addon_bpMonitor") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_bpMonitor_count && (
              <span className="text-red-500 text-xs">{errors.addon_bpMonitor_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* NEW ADD-ONS BELOW */}

      {/* Toilet Occupancy Mat */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_toiletMat")}
          className="h-4 w-4"
        />
        <span className="w-40">Toilet Occupancy Mat</span>

        {watch("addon_toiletMat") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_toiletMat_count", {
                required: watch("addon_toiletMat") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_toiletMat_count && (
              <span className="text-red-500 text-xs">{errors.addon_toiletMat_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Double Door Sensor */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_doubleDoorSensor")}
          className="h-4 w-4"
        />
        <span className="w-40">Double Door Sensor</span>

        {watch("addon_doubleDoorSensor") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_doubleDoorSensor_count", {
                required: watch("addon_doubleDoorSensor") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_doubleDoorSensor_count && (
              <span className="text-red-500 text-xs">{errors.addon_doubleDoorSensor_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Bed Mat Sensor */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_bedMatSensor")}
          className="h-4 w-4"
        />
        <span className="w-40">Bed Mat Sensor</span>

        {watch("addon_bedMatSensor") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_bedMatSensor_count", {
                required: watch("addon_bedMatSensor") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_bedMatSensor_count && (
              <span className="text-red-500 text-xs">{errors.addon_bedMatSensor_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Thermostat */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_thermostat")}
          className="h-4 w-4"
        />
        <span className="w-40">Thermostat</span>

        {watch("addon_thermostat") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_thermostat_count", {
                required: watch("addon_thermostat") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_thermostat_count && (
              <span className="text-red-500 text-xs">{errors.addon_thermostat_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Weigh Scale */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_weighScale")}
          className="h-4 w-4"
        />
        <span className="w-40">Weigh Scale</span>

        {watch("addon_weighScale") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_weighScale_count", {
                required: watch("addon_weighScale") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_weighScale_count && (
              <span className="text-red-500 text-xs">{errors.addon_weighScale_count.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Pulse Oximeter */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          {...register("addon_pulseOximeter")}
          className="h-4 w-4"
        />
        <span className="w-40">Pulse Oximeter</span>

        {watch("addon_pulseOximeter") && (
          <div className="flex items-center gap-1">
            <label className="text-sm text-gray-600">Qty</label>
            <input
              type="number"
              min="1"
              {...register("addon_pulseOximeter_count", {
                required: watch("addon_pulseOximeter") ? 'Quantity is required' : false,
                min: { value: 1, message: 'Minimum quantity is 1' }
              })}
              className="w-16 border px-2 py-1 rounded"
            />
            {errors.addon_pulseOximeter_count && (
              <span className="text-red-500 text-xs">{errors.addon_pulseOximeter_count.message}</span>
            )}
          </div>
        )}
      </div>

    </div>

  </div>
</div>

            <div className='p-2 rounded-md'>
              <h2 className='text-lg font-semibold text-pink-700'>
                Alexa Smart Properties
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 p-4'>
                <div className='w-full'>
                  <Switch
                    label='Activate Member'
                    name='alexa_enable'
                    control={control}
                    onChange={(checked) => {
                      handle_alexa_Change(checked);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          {Object.keys(errors).length > 0 && (
            <p className='text-red-600 text-sm font-medium mt-4'>
              *Fields marked in red require correction*
            </p>
          )}

          <div className='flex justify-end mt-6 gap-12 h-9'>
            {showNotification && (
              <PopupNotification
                message={NotificationMessage.message}
                type={NotificationMessage.type}
                duration={3000}
              />
            )}
          </div>
          <div className='flex justify-center mt-6 gap-12 relative'>
            <Button type='button' buttonVariant='solid' onClick={handleBack}>
              Cancel
            </Button>
            <Button type='submit'>Add Member</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClient;
