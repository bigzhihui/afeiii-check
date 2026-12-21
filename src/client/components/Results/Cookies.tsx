import { Card } from 'client/components/Form/Card';
import Row, { ExpandableRow } from 'client/components/Form/Row';
import { fromFindings } from 'client/components/misc/Icon';
import { parseCookies, checkCookie } from 'client/analysis/rules/cookies';
const labels: Record<string, string> = {
  domain: '作用域',
  path: '路径',
  expires: '到期时间',
  'max-age': '有效秒数',
  secure: 'Secure',
  httponly: 'HttpOnly',
  samesite: 'SameSite',
};
const CookiesCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const { pageUrl, statusCode, headerCookies, clientCookies, browserCompleted } = props.data;
  const headers = parseCookies(headerCookies);
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="请求网址" plaintext={pageUrl} />
      <Row lbl="首次状态码" val={statusCode} />
      <Row lbl="首次响应的 Set-Cookie 数" val={headers.length} term="cookie-security" />
      <p>已隐藏 Cookie 值。展开名称可查看属性。</p>
      {headers.map(({ name, attrs }, index) => (
        <ExpandableRow
          key={index}
          lbl={name}
          val={`${attrs.length} 项属性`}
          {...fromFindings(checkCookie(name, attrs))}
          rowList={attrs.map(({ key, value }) => ({
            lbl: Object.hasOwn(labels, key) ? labels[key] : key,
            val: value || '已声明',
          }))}
        />
      ))}
      {!browserCompleted ? (
        <p>浏览器检查未完成，仅展示首次响应。</p>
      ) : (
        <>
          <Row lbl="检测浏览器加载后保留的 Cookie 数" val={clientCookies.length} />
          <p>检测浏览器会跟随跳转。这里的数量不能与首次响应直接相加。</p>
          {clientCookies.map((c: any, i: number) => (
            <ExpandableRow
              key={i}
              lbl={c.name}
              val={c.domain}
              rowList={[
                { lbl: '路径', val: c.path },
                { lbl: 'Secure', val: c.secure ? '是' : '否' },
                { lbl: 'HttpOnly', val: c.httpOnly ? '是' : '否' },
                { lbl: 'SameSite', val: c.sameSite || '未声明' },
              ]}
            />
          ))}
        </>
      )}
    </Card>
  );
};
export default CookiesCard;
