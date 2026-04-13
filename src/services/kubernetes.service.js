// services/kubernetes.service.js
let k8sApi;
let coreApi;

async function initKubernetesClient() {
  if (k8sApi && coreApi) {
    return;
  }

  const k8s = await import('@kubernetes/client-node');
  const kc = new k8s.KubeConfig();

  if (process.env.KUBECONFIG) {
    kc.loadFromFile(process.env.KUBECONFIG);
  } else if (process.env.KUBERNETES_SERVICE_HOST) {
    kc.loadFromCluster();
  } else {
    kc.loadFromDefault();
  }

  k8sApi = kc.makeApiClient(k8s.AppsV1Api);
  coreApi = kc.makeApiClient(k8s.CoreV1Api);
}

async function restartDeployment(name, namespace) {
  await initKubernetesClient();

  const patch = {
    spec: {
      template: {
        metadata: {
          annotations: {
            'kubectl.kubernetes.io/restartedAt': new Date().toISOString(),
          },
        },
      },
    },
  };

  return k8sApi.patchNamespacedDeployment(
    name,
    namespace,
    patch,
    undefined,
    undefined,
    undefined,
    undefined,
    {
      headers: {
        'Content-Type': 'application/strategic-merge-patch+json',
      },
    }
  );
}

async function getLogs(pod, namespace) {
  await initKubernetesClient();
  return coreApi.readNamespacedPodLog(pod, namespace);
}

module.exports = { restartDeployment, getLogs };