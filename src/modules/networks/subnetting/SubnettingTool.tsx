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
    const interestingOctetIdx = cidr === 32 ? 3 : Math.floor(cidr / 8);
    const maskOctets = result.mask.split('.').map(Number);
    const magicOctet = maskOctets[interestingOctetIdx] ?? 0;
    const blockSize = cidr === 32 ? 1 : 256 - magicOctet;
    const totalAddresses = 2 ** hostBits;

    breakdownSteps.push(
      {
        label: 'Host bits & block size',
        input: `/${cidr} (${cidr} network bits)`,
        result: `${hostBits} host bits (block ${blockSize})`,
        detail:
          cidr === 32
            ? '32 - 32 = 0 host bits; single-host /32 route with block size 1'
            : cidr === 0
              ? '32 - 0 = 32 host bits; magic number 256 - 0 = 256 in octet 1'
              : `32 - ${cidr} = ${hostBits} host bits; magic number in octet ${interestingOctetIdx + 1}: 256 - ${magicOctet} = ${blockSize}`,
      },
      {
        label: 'Bitwise mask & network ID',
        input: `${ip} & ${result.mask}`,
        result: result.network,
        detail: `Bitwise AND clears the ${hostBits} host bit${hostBits === 1 ? '' : 's'} to anchor the network address`,
      },
      {
        label: 'Broadcast & usable hosts',
        input: `${result.network} | ~mask`,
        result: `${result.hosts.toLocaleString()} usable`,
        detail:
          cidr === 32
            ? `Broadcast: ${result.broadcast}; 2^0 = 1 single host address`
            : cidr === 31
              ? `Broadcast: ${result.broadcast}; 2^1 = 2 point-to-point addresses`
              : `Broadcast: ${result.broadcast}; 2^${hostBits} - 2 = ${totalAddresses.toLocaleString()} - 2 = ${result.hosts.toLocaleString()} usable hosts`,
      },
    );
  }

  return (
    <ModuleWorkbench
      breakdown={
        result ? (
          <CalculationBreakdown
            steps={breakdownSteps}
            summaryFormula={`${result.network}/${cidr} (${result.hosts.toLocaleString()} hosts)`}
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
