#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);vector<char>s(n,0);long long m=-1;for(int i=n-1;i>=0;i--)if(a[i]>m){s[i]=1;m=a[i];}bool f=1;for(int i=0;i<n;i++)if(s[i]){printf(f?"%lld":" %lld",a[i]);f=0;}printf("\n");}
