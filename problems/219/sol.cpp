#include <cstdio>
#include <cstring>
int n,m,L;char g[8][8],w[16];bool u[8][8];
bool go(int i,int j,int k){if(i<0||j<0||i>=n||j>=m||u[i][j]||g[i][j]!=w[k])return false;if(k==L-1)return true;u[i][j]=1;bool r=go(i+1,j,k+1)||go(i-1,j,k+1)||go(i,j+1,k+1)||go(i,j-1,k+1);u[i][j]=0;return r;}
int main(){scanf("%d %d",&n,&m);for(int i=0;i<n;i++)scanf("%s",g[i]);int q;scanf("%d",&q);while(q--){scanf("%s",w);L=strlen(w);bool ok=false;for(int i=0;i<n&&!ok;i++)for(int j=0;j<m&&!ok;j++)ok=go(i,j,0);puts(ok?"DA":"NU");}}
