#include <cstdio>
static char g[1005][1005];static int d[1005];
int main(){int n,m;scanf("%d %d",&n,&m);for(int i=0;i<n;i++)scanf("%s",g[i]);const int M=666013;for(int i=0;i<n;i++)for(int j=0;j<m;j++){if(g[i][j]=='#'){d[j]=0;continue;}if(i==0&&j==0){d[j]=1;continue;}int v=d[j];if(j)v+=d[j-1];d[j]=v%M;}printf("%d\n",d[m-1]);}
