#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>d(n+1,std::vector<int>(m+1,0));int b=0;
for(int i=1;i<=n;i++)for(int j=1;j<=m;j++){int x;scanf("%d",&x);if(x){d[i][j]=1+std::min({d[i-1][j],d[i][j-1],d[i-1][j-1]});b=std::max(b,d[i][j]);}}printf("%d\n",b);}
