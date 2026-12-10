#include <cstdio>
#include <vector>
std::vector<long long>a;
void di(int l,int r,long long&mx,long long&mn){if(l==r){mx=mn=a[l];return;}int m=(l+r)/2;long long x1,n1,x2,n2;di(l,m,x1,n1);di(m+1,r,x2,n2);mx=x1>x2?x1:x2;mn=n1<n2?n1:n2;}
int main(){int n;scanf("%d",&n);a.resize(n);for(auto&x:a)scanf("%lld",&x);long long mx,mn;di(0,n-1,mx,mn);printf("%lld %lld\n",mx,mn);}
