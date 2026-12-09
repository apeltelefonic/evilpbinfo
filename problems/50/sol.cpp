#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);long long b=LLONG_MIN,c=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);c=(i==0)?x:max(c+x,x);b=max(b,c);}printf("%lld\n",b);}
