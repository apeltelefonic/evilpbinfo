#include <cstdio>
#include <cstdlib>
int n,st[10],cnt;bool u[10];
void bt(int k){if(k==n){cnt++;for(int i=0;i<n;i++)printf("%d ",st[i]);puts("");return;}for(int x=1;x<=n;x++)if(!u[x]&&(k==0||abs(x-st[k-1])>=2)){u[x]=1;st[k]=x;bt(k+1);u[x]=0;}}
int main(){scanf("%d",&n);bt(0);if(!cnt)puts("NU EXISTA");}
