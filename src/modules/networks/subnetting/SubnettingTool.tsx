import clsx from 'clsx';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BreakdownStep,
  CalculationBreakdown,
  ModuleWorkbench,
} from '@/components/core/CalculationBreakdown';
import { CoreBaseInput } from '@/components/core/CoreBaseInput';
import { CoreSlider } from '@/components/core/CoreSlider';
import { FUIGlassPanel } from '@/components/core/FUIGlassPanel';
import { calculateSubnet } from './logic';
import styles from './Subnetting.module.scss';

export const SubnettingTool: React.FC = () => {
  const { t } = useTranslation('subnetting');
  const [ip, setIp] = useState('192.168.1.10');
  const [cidr, setCidr] = useState(24);

  const result = calculateSubnet(ip, cidr);

  const breakdownSteps: BreakdownStep[] = [];
  if (result) {
    const hostBits = 32 - cidr;
    const totalAddresses = 2 ** hostBits;

    breakdownSteps.push(
      {
        label: 'Split the 32 bits',
        result: `${hostBits} ${hostBits === 1 ? 'bit' : 'bits'} for devices`,
        detail:
          cidr === 32
            ? 'Every IPv4 address has 32 bits. With /32, all 32 bits point to this exact address, leaving 0 bits for extra devices.'
            : cidr === 0
              ? 'Every IPv4 address has 32 bits. With /0, no bits are locked to one network, leaving all 32 bits open for devices.'
              : `Every IPv4 address has 32 bits. With /${cidr}, the first ${cidr} ${cidr === 1 ? 'bit identifies' : 'bits identify'} the network, leaving ${hostBits} ${hostBits === 1 ? 'bit' : 'bits'} for devices (${totalAddresses.toLocaleString()} total addresses).`,
      },
      {
        label: 'Find the starting network address',
        result: result.network,
        detail:
          cidr === 32
            ? `Subnet mask ${result.mask} keeps every number in ${ip} fixed in place, so the network address is ${result.network}.`
            : `Subnet mask ${result.mask} keeps the network part of ${ip} and clears the device part to zero, landing on ${result.network}.`,
      },
      {
        label: 'Count usable device addresses',
        result: `${result.hosts.toLocaleString()} usable`,
        detail:
          cidr === 32
            ? `A /32 subnet holds 1 single device address (${result.network}), so no addresses are set aside.`
            : cidr === 31
              ? `A /31 subnet is a special 2-address link between two routers (${result.network} and ${result.broadcast}), so both addresses are usable.`
              : `Out of ${totalAddresses.toLocaleString()} total addresses, 2 are reserved: the first (${result.network}) names the network and the last (${result.broadcast}) broadcasts to everyone. That leaves ${result.hosts.toLocaleString()} usable device addresses.`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        result ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${result.network}/${cidr} with ${result.hosts.toLocaleString()} usable ${result.hosts === 1 ? 'device' : 'devices'}`}
            summaryValue={result.range}
          />
        ) : undefined
      }
    >
      <FUIGlassPanel className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>{t('title')}</h2>
        </div>

        <div className={styles.container}>
          <div className={styles.inputGroup}>
            <label htmlFor="subnetting-ip-input" className={styles.label}>
              {t('label_ip')}
            </label>
            <CoreBaseInput
              id="subnetting-ip-input"
              value={ip}
              onChangeValue={setIp}
              allowedChars={/^[0-9.]*$/}
              maxLength={15}
              placeholder="192.168.0.1"
            />
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.sliderHeader}>
              <label htmlFor="subnetting-cidr-slider" className={styles.label}>
                {t('label_cidr')}
              </label>
              <span className={styles.cidrValue}>/{cidr}</span>
            </div>
            <CoreSlider
              id="subnetting-cidr-slider"
              min={0}
              max={32}
              value={cidr}
              onChange={setCidr}
            />
          </div>

          {result ? (
            <div className={styles.results}>
              <div className={styles.resultItem}>
                <span className={styles.resLabel}>{t('label_network')}</span>
                <span className={styles.resValue}>{result.network}</span>
              </div>
              <div className={styles.resultItem}>
                <span className={styles.resLabel}>{t('label_broadcast')}</span>
                <span className={styles.resValue}>{result.broadcast}</span>
              </div>
              <div className={styles.resultItem}>
                <span className={styles.resLabel}>{t('label_mask')}</span>
                <span className={styles.resValue}>{result.mask}</span>
              </div>
              <div className={styles.resultItem}>
                <span className={styles.resLabel}>{t('label_hosts')}</span>
                <span className={styles.resValue}>{result.hosts.toLocaleString()}</span>
              </div>
              <div className={clsx(styles.resultItem, styles.spanTwo)}>
                <span className={styles.resLabel}>{t('label_range')}</span>
                <span className={styles.resValue}>{result.range}</span>
              </div>
            </div>
          ) : (
            <div className={styles.results}>
              <div className={clsx(styles.resultItem, styles.spanTwo, styles.invalidResult)}>
                {t('label_invalid_ip')}
              </div>
            </div>
          )}
        </div>
      </FUIGlassPanel>
    </ModuleWorkbench>
  );
};
