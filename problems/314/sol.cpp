#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>d(n+1);for(auto&x:d)scanf("%lld",&x);std::vector<std::vector<long long>>c(n+1,std::vector<long long>(n+1,0));
for(int L=2;L<=n;L++)for(int i=1;i+L-1<=n;i++){int j=i+L-1;long long b=-1;for(int k=i;k<j;k++){long long v=c[i][k]+c[k+1][j]+d[i-1]*d[k]*d[j];if(b<0||v<b)b=v;}c[i][j]=b;}printf("%lld\n",c[1][n]);}
