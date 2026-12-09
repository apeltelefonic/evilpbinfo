#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);long long d=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){long long x;scanf("%lld",&x);if(j>i)d+=x;else if(j<i)d-=x;}printf("%lld\n",d);}
