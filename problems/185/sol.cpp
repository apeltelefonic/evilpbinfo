#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<std::vector<long long>>a(n,std::vector<long long>(n));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);
long long S=0,d1=0,d2=0;for(int j=0;j<n;j++)S+=a[0][j];bool ok=true;for(int i=0;i<n;i++){long long r=0,c=0;for(int j=0;j<n;j++){r+=a[i][j];c+=a[j][i];}if(r!=S||c!=S)ok=false;d1+=a[i][i];d2+=a[i][n-1-i];}
if(d1!=S||d2!=S)ok=false;puts(ok?"DA":"NU");}
