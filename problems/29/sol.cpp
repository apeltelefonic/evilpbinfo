#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){int a,b,c;cin>>a>>b>>c;if(a==10&&b==10&&c==10)cout<<"SUSPECT\n";else if(a+b+c>=15&&min(a,min(b,c))>=3)cout<<"SCAPI\n";else cout<<"CORIGENT\n";}
