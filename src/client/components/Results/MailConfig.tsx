import { Card } from 'client/components/Form/Card';
import Row, { ListRow, Section, type RowProps } from 'client/components/Form/Row';
import { fromFinding } from 'client/components/misc/Icon';
import type { Result } from 'client/analysis/types';
import {
  checkSpf,
  checkDmarc,
  checkSubdomainDmarc,
  checkDkim,
  checkMtaSts,
  checkTlsRpt,
  findRecords,
  mxHosts,
  sendsNoMail,
  type MailData,
} from 'client/analysis/rules/mail-config';

// Whether a record exists, or Invalid when it exists but fails, with the check's status
const checkRow = (found: boolean, check: Result): RowProps => {
  const { status, reason } = fromFinding(check);
  return { val: found && status === 'error' ? '无效' : found, status, reason };
};

// An optional record as Yes, or Not set up with any status its absence gets
const optional = (found: boolean, check?: Result | null): RowProps =>
  found ? { val: true } : { val: '未配置', ...fromFinding(check) };

// DKIM as a check, or why no key was found
const dkimStatus = (d: MailData): RowProps => {
  const found = !!d.dkim?.length;
  const row = checkRow(found, checkDkim(d));
  return found
    ? row
    : { ...row, val: d.dkimFailed ? '查询未完成' : sendsNoMail(d) ? '无需配置' : '常见项未命中' };
};

// MTA-STS as a check, or its mode while the policy is only being tested
const mtaStsStatus = (d: MailData): RowProps => {
  const check = checkMtaSts(d)!;
  if (d.mtaSts === null) return { val: '查询未完成', ...fromFinding(check) };
  if (!d.mtaSts) return optional(false, check);
  if (!d.mtaSts.mode) return { ...checkRow(true, check), val: '无法读取' };
  if (check.severity === 'info') return { val: `模式：${d.mtaSts.mode}`, ...fromFinding(check) };
  return checkRow(true, check);
};

const MailConfigCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const mailServer = props.data;
  const txt = mailServer.txtRecords || [];
  const hasRecord = (prefix: string) => findRecords(txt, prefix).length > 0;
  const senders = (findRecords(txt, 'v=spf1')[0] || '')
    .split(' ')
    .map((term) => term.split('include:')[1])
    .filter(Boolean);
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="查询域名" val={mailServer.domain} />
      {!mailServer.mxRecords?.length && <p>本次未查到 MX 记录，实际收发情况请向邮件服务商核对。</p>}
      <Section title="邮件安全检查">
        <Row lbl="SPF" term="spf" {...checkRow(hasRecord('v=spf1'), checkSpf(mailServer))} />
        <Row lbl="DKIM" term="dkim" {...dkimStatus(mailServer)} />
        <Row
          lbl="DMARC"
          term="dmarc"
          {...checkRow(
            hasRecord('v=DMARC1'),
            checkSubdomainDmarc(mailServer) || checkDmarc(mailServer),
          )}
        />
        {mailServer.dmarcDomain && <Row lbl="DMARC 策略来源" plaintext={mailServer.dmarcDomain} />}
        <Row lbl="BIMI" term="bimi" {...optional(hasRecord('v=BIMI1'))} />
        {mxHosts(mailServer).length > 0 && (
          <>
            <Row lbl="MTA-STS" term="mta-sts" {...mtaStsStatus(mailServer)} />
            <Row
              lbl="TLS-RPT"
              term="tls-rpt"
              {...(mailServer.tlsRptFailed
                ? { val: '查询未完成' }
                : optional(hasRecord('v=TLSRPTv1'), checkTlsRpt(mailServer)))}
            />
            <Row
              lbl="DANE"
              term="dane"
              {...(mailServer.daneIncomplete
                ? { val: '查询未完成' }
                : optional(mailServer.dane?.length > 0))}
            />
          </>
        )}
      </Section>
      <p>
        本次尝试了 {mailServer.dkimChecked} 个常见 DKIM 选择器。未命中时，请按邮件签名里的 s=
        字段核对自定义名称。
      </p>
      {!!mailServer.dkimFailed && <p>有 {mailServer.dkimFailed} 项选择器查询失败，结果不完整。</p>}
      {mailServer.mxRecords?.length > 0 && (
        <Section title="MX 记录">
          {mailServer.mxRecords.map((record: any, index: number) => (
            <Row
              key={index}
              lbl={record.exchange || '空 MX（不接收邮件）'}
              val={record.exchange && `优先级：${record.priority}`}
            />
          ))}
        </Section>
      )}
      {mailServer.mailServices?.length > 0 && (
        <Section title="外部邮件服务">
          {mailServer.mailServices.map((service: any, index: number) => (
            <Row key={index} lbl={service.provider} plaintext={service.value} />
          ))}
        </Section>
      )}
      {senders.length > 0 && <ListRow title="授权发件服务" list={senders} />}
      {txt.length > 0 && (
        <Section title={`邮件相关 TXT 记录（${txt.length}）`} collapsible>
          {txt.map((record: string[], index: number) => (
            <Row key={index} plaintext={record.join('')} />
          ))}
        </Section>
      )}
    </Card>
  );
};

export default MailConfigCard;
