#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<std::vector<int>>a(n,std::vector<int>(n));for(auto&r:a)for(auto&x:r)scanf("%d",&x);bool ok=true;
for(int i=0;i<n;i++)for(int j=0;j<i;j++)if(a[i][j]!=a[j][i])ok=false;puts(ok?"DA":"NU");}
