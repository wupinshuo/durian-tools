"use client";

import React, { useState, useEffect, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGlobe,
  faSync,
  faCopy,
  faMapMarkerAlt,
  faNetworkWired,
  faClock,
  faServer,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AlertContainer from "@/components/ui/AlertContainer";

interface IPInfo {
  ip: string;
  network?: string;
  version?: string;
  country?: string;
  countryCode?: string;
  region?: string;
  city?: string;
  postal?: string;
  isp?: string;
  timezone?: string;
  utcOffset?: string;
  latitude?: number;
  longitude?: number;
  asn?: string;
  currency?: string;
  languages?: string;
}

export default function IPPage() {
  const [ipInfo, setIpInfo] = useState<IPInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [manualIp, setManualIp] = useState("");
  const [queryLoading, setQueryLoading] = useState(false);

  // 页面加载时自动获取当前IP
  useEffect(() => {
    fetchCurrentIP();
  }, []);

  // 获取当前访问者的IP信息
  const fetchCurrentIP = async () => {
    setLoading(true);
    try {
      // 使用 ipapi.co API 获取详细信息
      const response = await fetch("https://ipapi.co/json/");

      if (!response.ok) {
        throw new Error("API请求失败");
      }

      const data = await response.json();

      setIpInfo({
        ip: data.ip,
        network: data.network,
        version: data.version,
        country: data.country_name,
        countryCode: data.country_code,
        region: data.region,
        city: data.city,
        postal: data.postal,
        isp: data.org,
        timezone: data.timezone,
        utcOffset: data.utc_offset,
        latitude: data.latitude,
        longitude: data.longitude,
        asn: data.asn,
        currency: data.currency,
        languages: data.languages,
      });

      if (window.showAlert) {
        window.showAlert("🌐 IP 信息获取成功", "success");
      }
    } catch (error) {
      console.error("获取IP失败:", error);

      // 降级方案：只获取IP地址
      try {
        const fallbackRes = await fetch("https://api.ipify.org?format=json");
        const { ip } = await fallbackRes.json();

        setIpInfo({
          ip,
          country: "无法获取",
          region: "-",
          city: "-",
          isp: "-",
        });

        if (window.showAlert) {
          window.showAlert("⚠️ 仅获取到 IP 地址", "info");
        }
      } catch (fallbackError) {
        if (window.showAlert) {
          window.showAlert("❌ 获取失败，请检查网络连接", "error");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // 查询指定IP地址的信息
  const queryIP = async () => {
    if (!manualIp.trim()) {
      if (window.showAlert) {
        window.showAlert("📝 请输入 IP 地址", "info");
      }
      return;
    }

    // 简单的IP格式验证
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6Regex = /^([0-9a-fA-F]{0,4}:){7}[0-9a-fA-F]{0,4}$/;

    if (!ipv4Regex.test(manualIp) && !ipv6Regex.test(manualIp)) {
      if (window.showAlert) {
        window.showAlert("⚠️ IP 地址格式不正确", "error");
      }
      return;
    }

    setQueryLoading(true);
    try {
      const response = await fetch(`https://ipapi.co/${manualIp}/json/`);

      if (!response.ok) {
        throw new Error("查询失败");
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.reason || "无效的IP地址");
      }

      setIpInfo({
        ip: data.ip,
        network: data.network,
        version: data.version,
        country: data.country_name,
        countryCode: data.country_code,
        region: data.region,
        city: data.city,
        postal: data.postal,
        isp: data.org,
        timezone: data.timezone,
        utcOffset: data.utc_offset,
        latitude: data.latitude,
        longitude: data.longitude,
        asn: data.asn,
        currency: data.currency,
        languages: data.languages,
      });

      if (window.showAlert) {
        window.showAlert("✅ 查询成功", "success");
      }
    } catch (error) {
      console.error("查询IP失败:", error);
      if (window.showAlert) {
        const message = error instanceof Error ? error.message : "查询失败";
        window.showAlert(`❌ ${message}`, "error");
      }
    } finally {
      setQueryLoading(false);
    }
  };

  // 复制IP到剪贴板
  const copyIP = useCallback(async () => {
    if (!ipInfo?.ip) return;

    try {
      await navigator.clipboard.writeText(ipInfo.ip);
      if (window.showAlert) {
        window.showAlert("✅ 已复制 IP 地址", "success");
      }
    } catch (error) {
      if (window.showAlert) {
        window.showAlert("❌ 复制失败", "error");
      }
    }
  }, [ipInfo]);

  // 复制完整信息
  const copyAllInfo = useCallback(async () => {
    if (!ipInfo) return;

    const text = `IP 地址: ${ipInfo.ip}
IP 网段: ${ipInfo.network || "-"}
IP 版本: ${ipInfo.version || "-"}
国家/地区: ${ipInfo.country || "-"} (${ipInfo.countryCode || "-"})
省份/州: ${ipInfo.region || "-"}
城市: ${ipInfo.city || "-"}
ISP 运营商: ${ipInfo.isp || "-"}
ASN: ${ipInfo.asn || "-"}
时区: ${ipInfo.timezone || "-"} (${ipInfo.utcOffset || "-"})
经纬度: ${ipInfo.latitude || "-"}, ${ipInfo.longitude || "-"}
货币: ${ipInfo.currency || "-"}
语言: ${ipInfo.languages || "-"}`;

    try {
      await navigator.clipboard.writeText(text);
      if (window.showAlert) {
        window.showAlert("✅ 已复制完整信息", "success");
      }
    } catch (error) {
      if (window.showAlert) {
        window.showAlert("❌ 复制失败", "error");
      }
    }
  }, [ipInfo]);

  return (
    <>
      <Navbar />
      <div className="container py-4 flex-1">
        <div className="mx-auto" style={{ maxWidth: "64rem" }}>
          {/* 页面头部 */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">IP 地址查询</h1>
            <button
              type="button"
              onClick={fetchCurrentIP}
              disabled={loading}
              className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FontAwesomeIcon
                icon={faSync}
                className={`mr-2 ${loading ? "animate-spin" : ""}`}
              />
              刷新
            </button>
          </div>

          {/* 当前IP信息卡片 */}
          {loading ? (
            <div
              className="border border-border rounded-lg p-8 text-center mb-6"
              style={{ backgroundColor: "var(--background-alt)" }}
            >
              <FontAwesomeIcon
                icon={faSync}
                className="text-4xl text-primary mb-4 animate-spin"
              />
              <p className="text-lg">正在获取您的 IP 信息...</p>
            </div>
          ) : ipInfo ? (
            <div
              className="border border-border rounded-lg p-6 mb-6"
              style={{ backgroundColor: "var(--background-alt)" }}
            >
              {/* IP地址主显示 */}
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  您的公网 IP 地址
                </p>
                <div className="flex items-center justify-center gap-3">
                  <h2
                    className="text-4xl font-bold"
                    style={{ color: "var(--primary)" }}
                  >
                    {ipInfo.ip}
                  </h2>
                  <button
                    type="button"
                    onClick={copyIP}
                    className="btn btn-outline"
                    title="复制IP地址"
                  >
                    <FontAwesomeIcon icon={faCopy} />
                  </button>
                </div>
              </div>

              {/* 详细信息网格 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* IP 网段 */}
                {ipInfo.network && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                    <FontAwesomeIcon
                      icon={faNetworkWired}
                      className="text-xl text-primary mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        IP 网段
                      </p>
                      <p className="font-semibold font-mono text-sm break-all">
                        {ipInfo.network}
                      </p>
                    </div>
                  </div>
                )}

                {/* IP 版本 */}
                {ipInfo.version && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                    <FontAwesomeIcon
                      icon={faGlobe}
                      className="text-xl text-primary mt-1"
                    />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        IP 版本
                      </p>
                      <p className="font-semibold">{ipInfo.version}</p>
                    </div>
                  </div>
                )}

                {/* 地理位置 */}
                <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                  <FontAwesomeIcon
                    icon={faMapMarkerAlt}
                    className="text-xl text-primary mt-1"
                  />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      地理位置
                    </p>
                    <p className="font-semibold">
                      {ipInfo.country || "-"} {ipInfo.region || ""}{" "}
                      {ipInfo.city || ""}
                      {ipInfo.countryCode && (
                        <span className="ml-2 text-xs text-gray-500">
                          ({ipInfo.countryCode})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* ISP信息 */}
                <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                  <FontAwesomeIcon
                    icon={faNetworkWired}
                    className="text-xl text-primary mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      ISP 运营商
                    </p>
                    <p className="font-semibold text-sm break-all">
                      {ipInfo.isp || "-"}
                    </p>
                  </div>
                </div>

                {/* ASN */}
                <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                  <FontAwesomeIcon
                    icon={faServer}
                    className="text-xl text-primary mt-1"
                  />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      ASN
                    </p>
                    <p className="font-semibold font-mono">
                      {ipInfo.asn || "-"}
                    </p>
                  </div>
                </div>

                {/* 时区 */}
                <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                  <FontAwesomeIcon
                    icon={faClock}
                    className="text-xl text-primary mt-1"
                  />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      时区
                    </p>
                    <p className="font-semibold">
                      {ipInfo.timezone || "-"}
                      {ipInfo.utcOffset && (
                        <span className="ml-2 text-sm text-gray-500">
                          ({ipInfo.utcOffset})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* 经纬度 */}
                {ipInfo.latitude && ipInfo.longitude && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-background md:col-span-2">
                    <FontAwesomeIcon
                      icon={faGlobe}
                      className="text-xl text-primary mt-1"
                    />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        经纬度坐标
                      </p>
                      <p className="font-semibold font-mono">
                        {ipInfo.latitude}, {ipInfo.longitude}
                      </p>
                      {/* <a
                        href={`https://www.google.com/maps?q=${ipInfo.latitude},${ipInfo.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline"
                      >
                        在地图上查看 →
                      </a> */}
                    </div>
                  </div>
                )}

                {/* 货币 */}
                {ipInfo.currency && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                    <FontAwesomeIcon
                      icon={faGlobe}
                      className="text-xl text-primary mt-1"
                    />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        货币
                      </p>
                      <p className="font-semibold">{ipInfo.currency}</p>
                    </div>
                  </div>
                )}

                {/* 语言 */}
                {ipInfo.languages && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-background">
                    <FontAwesomeIcon
                      icon={faGlobe}
                      className="text-xl text-primary mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        语言
                      </p>
                      <p className="font-semibold text-sm break-all">
                        {ipInfo.languages}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 复制完整信息按钮 */}
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={copyAllInfo}
                  className="btn btn-outline"
                >
                  <FontAwesomeIcon icon={faCopy} className="mr-2" />
                  复制完整信息
                </button>
              </div>
            </div>
          ) : null}

          {/* 手动查询IP */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">查询其他 IP 地址</h2>
            <div className="flex gap-2">
              <input
                type="text"
                className="input flex-1"
                placeholder="输入 IP 地址 (例如: 8.8.8.8)"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    queryIP();
                  }
                }}
              />
              <button
                type="button"
                onClick={queryIP}
                disabled={queryLoading}
                className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FontAwesomeIcon
                  icon={queryLoading ? faSync : faSearch}
                  className={`mr-2 ${queryLoading ? "animate-spin" : ""}`}
                />
                {queryLoading ? "查询中..." : "查询"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      <AlertContainer />
    </>
  );
}
