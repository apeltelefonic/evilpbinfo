#include <cstdio>
#include <vector>
int main(){int n;long long k;scanf("%d %lld",&n,&k);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);long long s=0;int l=0,c=0;
for(int r=0;r<n;r++){s+=a[r];while(s>k)s-=a[l++];if(s==k)c++;}printf("%d\n",c);}
