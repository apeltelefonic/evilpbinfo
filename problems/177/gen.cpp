#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*223);
if(t==1){puts("7\n1 2 3 3 2 4 4");return 0;}
if(t==2){puts("4\n5 5 5 5");return 0;}
if(t==3){puts("3\n5 5 5");return 0;}
int n=t<6?30:1000000;vector<long long>a;
if(t==6||t==7){for(int i=0;i<n/2;i++)a.push_back(r()%3);vector<long long>b(a.rbegin(),a.rend());a.insert(a.end(),b.begin(),b.end());if(t==7)a.insert(a.begin()+n/2,42);}
else{int M=t<6?3:t==8?2:t==9?4:1000000000;for(int i=0;i<n;i++)a.push_back(r()%M+1);}
printf("%d\n",(int)a.size());for(auto x:a)printf("%lld ",x);puts("");}
