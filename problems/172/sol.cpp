#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);scanf("%d",&m);std::vector<long long>b(m);for(auto&x:b)scanf("%lld",&x);
int j=0;bool any=false;for(int i=0;i<n;i++){while(j<m&&b[j]<a[i])j++;if(j<m&&b[j]==a[i])continue;printf("%lld ",a[i]);any=true;}puts(any?"":"VID");}
