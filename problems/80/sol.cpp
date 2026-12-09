#include <bits/stdc++.h>
using namespace std;
int main(){ int n; scanf("%d",&n); vector<string> v(n); char b[32]; for(auto&x:v){ scanf("%s",b); x=b; sort(x.begin(),x.end()); } sort(v.begin(),v.end()); long long a=0; for(int i=0,j;i<n;i=j){ j=i; while(j<n&&v[j]==v[i]) j++; long long k=j-i; a+=k*(k-1)/2; } printf("%lld\n",a); }
