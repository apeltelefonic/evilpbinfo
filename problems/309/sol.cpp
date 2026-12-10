#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>x(n),y(n);for(int i=0;i<n;i++)scanf("%lld %lld",&x[i],&y[i]);long long s=0;for(int i=0;i<n;i++){int j=(i+1)%n;s+=x[i]*y[j]-x[j]*y[i];}if(s<0)s=-s;printf("%lld.%d\n",s/2,s%2?5:0);}
