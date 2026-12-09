#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);int b=0,c=0;long long v=0;for(int i=0;i<n;i++){c=(i&&a[i]==a[i-1])?c+1:1;if(c>b){b=c;v=a[i];}}printf("%d %lld\n",b,v);}
