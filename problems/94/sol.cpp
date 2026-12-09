#include <cstdio>
int n,m,k,c[12],best[12]; bool adj[12][12]; long long cnt=0;
void bt(int i){ if(i==n){ if(!cnt) for(int j=0;j<n;j++) best[j]=c[j]; cnt++; return; }
 for(int v=1;v<=k;v++){ bool ok=1; for(int j=0;j<i;j++) if(adj[i][j]&&c[j]==v){ok=0;break;} if(ok){c[i]=v;bt(i+1);} } }
int main(){ scanf("%d %d %d",&n,&m,&k); for(int i=0;i<m;i++){int a,b; scanf("%d %d",&a,&b); a--;b--; adj[a][b]=adj[b][a]=1;} bt(0);
 printf("%lld\n",cnt); if(cnt) for(int j=0;j<n;j++) printf("%d%c",best[j],j+1==n?'\n':' '); }
