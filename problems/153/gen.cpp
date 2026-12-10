#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*89);
if(t==1){puts("4\n1 2 3 4");return 0;}
if(t==2){puts("1\n-5");return 0;}
int n=t<5?11:(t%2?100000:99999);printf("%d\n",n);vector<long long>a(n);
for(int i=0;i<n;i++)a[i]=(long long)(r()%2000000001)-1000000000;
if(t==3||t==6||t==7||t==9)for(int i=0;i<n/2;i++)a[n-1-i]=a[i];
if(t==7)a[n/2-1]++;
for(auto x:a)printf("%lld ",x);puts("");}
