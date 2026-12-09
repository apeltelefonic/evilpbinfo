#include <cstdio>
int n,m; char g[8][8]; bool u[8][8]; long long cnt=0;
void bt(int x,int y){ if(x==n-1&&y==m-1){cnt++;return;} int dx[]={1,-1,0,0},dy[]={0,0,1,-1};
 for(int k=0;k<4;k++){ int a=x+dx[k],b=y+dy[k]; if(a<0||b<0||a>=n||b>=m||u[a][b]||g[a][b]=='#') continue; u[a][b]=1; bt(a,b); u[a][b]=0; } }
int main(){ scanf("%d %d",&n,&m); for(int i=0;i<n;i++) scanf("%s",g[i]); if(g[0][0]!='#'&&g[n-1][m-1]!='#'){ u[0][0]=1; bt(0,0);} printf("%lld\n",cnt); }
